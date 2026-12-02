# Apex POS drawer bridge
# Run once on the shop PC. Leave the window open.
# Apex POS calls http://127.0.0.1:9123/kick

$port = 9123
$kick = [byte[]](0x1B, 0x70, 0x00, 0x19, 0xFA)

Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class RawPrinter {
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)]
  public class DOCINFO {
    [MarshalAs(UnmanagedType.LPWStr)] public string pDocName;
    [MarshalAs(UnmanagedType.LPWStr)] public string pOutputFile;
    [MarshalAs(UnmanagedType.LPWStr)] public string pDataType;
  }
  [DllImport("winspool.Drv", EntryPoint="OpenPrinterW", SetLastError=true, CharSet=CharSet.Unicode)]
  public static extern bool OpenPrinter(string p, out IntPtr h, IntPtr d);
  [DllImport("winspool.Drv", SetLastError=true)]
  public static extern bool ClosePrinter(IntPtr h);
  [DllImport("winspool.Drv", EntryPoint="StartDocPrinterW", SetLastError=true, CharSet=CharSet.Unicode)]
  public static extern bool StartDocPrinter(IntPtr h, int level, [In] DOCINFO di);
  [DllImport("winspool.Drv", SetLastError=true)]
  public static extern bool EndDocPrinter(IntPtr h);
  [DllImport("winspool.Drv", SetLastError=true)]
  public static extern bool StartPagePrinter(IntPtr h);
  [DllImport("winspool.Drv", SetLastError=true)]
  public static extern bool EndPagePrinter(IntPtr h);
  [DllImport("winspool.Drv", SetLastError=true)]
  public static extern bool WritePrinter(IntPtr h, byte[] b, int c, out int w);
  public static bool Send(string printer, byte[] bytes) {
    IntPtr h;
    if (!OpenPrinter(printer, out h, IntPtr.Zero)) return false;
    var di = new DOCINFO();
    di.pDocName = "Apex drawer";
    di.pDataType = "RAW";
    if (!StartDocPrinter(h, 1, di)) { ClosePrinter(h); return false; }
    StartPagePrinter(h);
    int written;
    bool ok = WritePrinter(h, bytes, bytes.Length, out written);
    EndPagePrinter(h);
    EndDocPrinter(h);
    ClosePrinter(h);
    return ok;
  }
}
"@

$printer = (Get-CimInstance Win32_Printer | Where-Object { $_.Default -eq $true } | Select-Object -First 1 -ExpandProperty Name)
if (-not $printer) {
  Write-Host "No default printer. Set the Xprinter as the default printer, then run again."
  pause
  exit 1
}
Write-Host "Using printer: $printer"
Write-Host "Listening on http://127.0.0.1:$port/kick"
Write-Host "Leave this window open."

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://127.0.0.1:$port/")
$listener.Start()

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $path = $ctx.Request.Url.AbsolutePath
  $ctx.Response.Headers.Add("Access-Control-Allow-Origin", "*")
  $ctx.Response.Headers.Add("Access-Control-Allow-Methods", "GET, OPTIONS")
  $ctx.Response.Headers.Add("Access-Control-Allow-Private-Network", "true")
  $ctx.Response.Headers.Add("Access-Control-Allow-Headers", "*")
  if ($ctx.Request.HttpMethod -eq "OPTIONS") {
    $ctx.Response.StatusCode = 204
    $ctx.Response.Close()
    continue
  }
  if ($path -eq "/kick") {
    $ok = [RawPrinter]::Send($printer, $kick)
    $body = if ($ok) { '{"ok":true}' } else { '{"ok":false}' }
    $ctx.Response.StatusCode = 200
    $bytes = [Text.Encoding]::UTF8.GetBytes($body)
    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } elseif ($path -eq "/print") {
    $reader = New-Object IO.StreamReader($ctx.Request.InputStream, [Text.Encoding]::UTF8)
    $text = $reader.ReadToEnd()
    $init = [byte[]](0x1B, 0x40)
    $center = [byte[]](0x1B, 0x61, 0x01)
    $left = [byte[]](0x1B, 0x61, 0x00)
    $cut = [byte[]](0x1D, 0x56, 0x00)
    $lines = $text -split "`n"
    $ms = New-Object IO.MemoryStream
    $ms.Write($init, 0, $init.Length)
    foreach ($line in $lines) {
      $clean = $line.TrimEnd("`r")
      if ($clean.StartsWith("@@C@@")) {
        $ms.Write($center, 0, $center.Length)
        $bytes = [Text.Encoding]::GetEncoding(936).GetBytes($clean.Substring(5) + "`r`n")
        $ms.Write($bytes, 0, $bytes.Length)
      } elseif ($clean.StartsWith("@@L@@")) {
        $ms.Write($left, 0, $left.Length)
      } else {
        $bytes = [Text.Encoding]::GetEncoding(936).GetBytes($clean + "`r`n")
        $ms.Write($bytes, 0, $bytes.Length)
      }
    }
    $feed = [Text.Encoding]::ASCII.GetBytes("`r`n`r`n`r`n`r`n")
    $ms.Write($feed, 0, $feed.Length)
    $ms.Write($cut, 0, $cut.Length)
    $payload = $ms.ToArray()
    $ok = [RawPrinter]::Send($printer, $payload)
    $body = if ($ok) { '{"ok":true}' } else { '{"ok":false}' }
    $ctx.Response.StatusCode = 200
    $out = [Text.Encoding]::UTF8.GetBytes($body)
    $ctx.Response.OutputStream.Write($out, 0, $out.Length)
  } else {
    $ctx.Response.StatusCode = 404
  }
  $ctx.Response.Close()
}
