# Trial builds. npm's signed proof is left out, because only the release workflow can make one.
import hashlib,json,os,platform,re,shutil,subprocess
T="/tmp/kbw-trial"; NEW=os.path.realpath(os.getcwd()); OLD=os.path.realpath(T+"/old")
# The real paths: /tmp is a link on a Mac, and go compares them.
A="pi-web-darwin-"+("arm64" if platform.machine()=="arm64" else "amd64")
def sh(c,cwd): subprocess.run(c,shell=True,cwd=cwd,check=True,env={**os.environ,"GOFLAGS":"-buildvcs=false","CGO_ENABLED":"0"})
def build(root,version,exits=False):
    over={}
    def patch(path,pattern,by):
        s,n=re.subn(pattern,by,open(f"{root}/{path}").read(),count=1); assert n==1,path
        o=f"{T}/overlay/{version}-{os.path.basename(path)}"; open(o,"w").write(s); over[f"{root}/{path}"]=o
    patch("internal/provenance/provenance.go",r"(func Check\(ctx context\.Context, name, version string, sha512 \[\]byte\) error \{\n)",r'\1	if ctx != nil {\n		println("TRIAL: the proof is not checked")\n		return nil\n	}\n')
    if exits: patch("internal/app/app.go",r'(\n	listener, err := net\.Listen\("tcp", addr\)\n)',r'\n	fmt.Fprintln(os.Stderr, "TRIAL: this version does not start")\n	os.Exit(1)\1')
    json.dump({"Replace":over},open(f"{T}/overlay/{version}.json","w")); d=f"{T}/www/v{version}"; os.makedirs(d)
    sh(f'go build -overlay {T}/overlay/{version}.json -ldflags="-s -w -X main.version=v{version}" -o {d}/{A} ./cmd/pi-web',root)
    data=open(f"{d}/{A}","rb").read(); assert b"TRIAL: the proof is not checked" in data and exits==(b"TRIAL: this version does not start" in data),version
    p=T+"/pkg"; shutil.rmtree(p,ignore_errors=True); os.makedirs(p); sh(f"git archive HEAD | tar x -C {p}",root); shutil.rmtree(p+"/try",ignore_errors=True)
    m=json.load(open(p+"/package.json")); m["version"]=version; json.dump(m,open(p+"/package.json","w"),indent=2)
    open(p+"/checksums.txt","w").write(hashlib.sha256(open(f"{d}/{A}","rb").read()).hexdigest()+f"  {A}\n")
    sh(f"npm pack --ignore-scripts --silent --pack-destination {d}",p); json.dump(m,open(d+"/package.json","w")); print("built",version,"exits" if exits else "",flush=True)
build(OLD,"0.0.1-beta.64"); build(NEW,"0.0.1-beta.901"); build(NEW,"0.0.1-beta.902"); build(NEW,"0.0.1-beta.903",True)
