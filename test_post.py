import urllib.request
import urllib.parse

url = 'http://127.0.0.1:5000/traffic'
data = urllib.parse.urlencode({'city': 'Vijayawada'}).encode()
req = urllib.request.Request(url, data=data, method='POST')
try:
    with urllib.request.urlopen(req, timeout=10) as resp:
        body = resp.read(2048)
        print('STATUS', resp.status)
        print(body.decode(errors='replace'))
except Exception as e:
    print('ERROR', e)
