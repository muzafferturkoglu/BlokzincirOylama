# Birleştirilmiş tezde dizinleri ve sayfa numaralarını günceller, sayfa başına düşen boş satırları kaldırır, Word ve PDF olarak kaydeder.
# Kullanım: powershell -NoProfile -ExecutionPolicy Bypass -File tez_bitir.ps1 -giris ham.docx -word Tez.docx -pdf Tez.pdf
param([string]$giris,[string]$word,[string]$pdf)
$w = New-Object -ComObject Word.Application; $w.Visible = $false; $w.DisplayAlerts = 0; $w.ScreenUpdating = $false
try {
  $d = $w.Documents.Open($giris, $false, $true)
  $d.Repaginate(); [void]$d.Fields.Update()
  # sayfanın ilk satırına düşen boş paragraflar (bölüm metninde)
  $silinen = 0; $son = $d.ComputeStatistics(2); $s = 1
  while ($s -le $son) {
    $r = $d.GoTo(1, 1, $s); $p = $r.Paragraphs.Item(1); $x = $p.Range
    if ($x.Text -eq "`r" -and $x.Start -eq $r.Start -and $x.InlineShapes.Count -eq 0 -and -not $x.Information(12)) { $x.Delete() | Out-Null; $silinen++; $d.Repaginate(); $son = $d.ComputeStatistics(2) } else { $s++ }
  }
  foreach ($k in 1..2) { foreach ($t in $d.TablesOfContents) { $t.Update() }; foreach ($t in $d.TablesOfFigures) { $t.Update() }; [void]$d.Fields.Update(); $d.Repaginate() }
  $d.TablesOfFigures.Item(3).Range.Font.Bold = 0   # Ekler Dizini kılavuz örneğindeki gibi koyu değil
  $d.SaveAs2($word, 16)
  $d.ExportAsFixedFormat($pdf, 17, $false, 0, 0, 1, 1, 0, $true, $true, 1, $true, $true, $false)
  "sayfa $($d.ComputeStatistics(2)) | kaldirilan bos satir $silinen | yorum $($d.Comments.Count) | dizin $($d.TablesOfContents.Count) + $($d.TablesOfFigures.Count)"
  $d.Close($false)
} finally { $w.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($w) }
