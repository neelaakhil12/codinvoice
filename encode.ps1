$bytes = [System.IO.File]::ReadAllBytes("template.png")
$b64 = [System.Convert]::ToBase64String($bytes)
$content = "const TEMPLATE_BASE64 = `"data:image/png;base64," + $b64 + "`";"
[System.IO.File]::WriteAllText("assets.js", $content)
