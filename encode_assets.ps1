function Encode-FileToBase64($filePath) {
    if ([System.IO.File]::Exists($filePath)) {
        $bytes = [System.IO.File]::ReadAllBytes($filePath)
        $b64 = [System.Convert]::ToBase64String($bytes)
        return "'data:image/png;base64," + $b64 + "'"
    } else {
        return "undefined"
    }
}

$logoObj = Encode-FileToBase64("image copy 5.png")
$signObj = Encode-FileToBase64("image copy 6.png")
$stampObj = Encode-FileToBase64("image copy 7.png")

$content = "const LOGO_BASE64 = " + $logoObj + ";`r`nconst SIGN_BASE64 = " + $signObj + ";`r`nconst STAMP_BASE64 = " + $stampObj + ";"
[System.IO.File]::WriteAllText("assets.js", $content)
