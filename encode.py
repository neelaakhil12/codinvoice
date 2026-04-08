import base64
with open('template.png', 'rb') as f:
    data = base64.b64encode(f.read()).decode()
with open('assets.js', 'w') as f:
    f.write(f'const TEMPLATE_BASE64 = "data:image/png;base64,{data}";\n')
