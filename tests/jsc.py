"""Run the HTML parser-independent rules on JavaScriptCoreGTK. Does not test WebKit layout."""
from ctypes import CDLL, c_void_p, c_char_p, c_int, c_size_t, c_bool, POINTER, byref, create_string_buffer
from pathlib import Path
from ctypes.util import find_library
j=CDLL(find_library("javascriptcoregtk-4.1"))
def bind(name,result,*params):
    fn=getattr(j,name)
    fn.restype=result
    fn.argtypes=params
    return fn
P=c_void_p
create=bind("JSGlobalContextCreate",P,P)
release=bind("JSGlobalContextRelease",None,P)
jsstr=bind("JSStringCreateWithUTF8CString",P,c_char_p)
free=bind("JSStringRelease",None,P)
string=bind("JSValueToStringCopy",P,P,P,POINTER(P))
size=bind("JSStringGetMaximumUTF8CStringSize",c_size_t,P)
utf8=bind("JSStringGetUTF8CString",c_size_t,P,c_char_p,c_size_t)
check=bind("JSCheckScriptSyntax",c_bool,P,P,P,c_int,POINTER(P))
evaluate=bind("JSEvaluateScript",P,P,P,P,P,c_int,POINTER(P))
def run(src,parse=False):
    c=create(None)
    exc=P()
    script=jsstr(src.encode())
    try:
        if parse:
            if check(c,script,None,1,byref(exc)):return
        else:result=evaluate(c,script,None,None,1,byref(exc))
        val=string(c,exc.value or result,None)
        buf=create_string_buffer(size(val))
        utf8(val,buf,len(buf))
        free(val)
        if exc.value:raise RuntimeError(buf.value.decode())
        print(buf.value.decode())
    finally:
        free(script)
        release(c)
src=Path('index.html').read_text().split('<script>')[1].split('</script>')[0]
run(src,True)
print('JavaScriptCoreGTK HTML script syntax OK')
test=Path('tests/jars.cjs').read_text().split('rules+persistence+`')[1].split('`,{crypto:')[0]
rules=src.split('// Sprite sheets')[0]+src[src.index('const storage='):src.index("window.addEventListener('storage'")]
run("""
const crypto={getRandomValues:a=>{a[0]=123;return a}};
let output=[];
const console={log:msg=>output.push(msg)};
function assert(v,msg){if(!v)throw Error(msg||'assertion failed')}
assert.equal=(a,b)=>assert(a===b,a+' != '+b);
assert.notEqual=(a,b)=>assert(a!==b,a+' == '+b);
"""+rules+test+"\noutput.join('\\n')")
