# Server preview lokal: ruby dev/serve.rb  -> http://localhost:8788
# Merender halaman memakai kode yang sama dengan Cloudflare (via JavaScriptCore).
require 'webrick'; require 'json'; require 'open3'
JSC = '/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc'
ROOT = File.expand_path('..', __dir__)
s = WEBrick::HTTPServer.new(Port: (ENV['PORT'] || 8788).to_i, BindAddress: '127.0.0.1', DocumentRoot: File.join(ROOT, 'public'), AccessLog: [], Logger: WEBrick::Log.new($stderr, WEBrick::Log::WARN))
s.mount_proc('/') do |req, res|
  file = File.join(ROOT, 'public', req.path)
  if req.path != '/' && File.file?(file)
    res.body = File.binread(file)
    res['Content-Type'] = WEBrick::HTTPUtils.mime_type(file, WEBrick::HTTPUtils::DefaultMimeTypes.merge('js' => 'text/javascript', 'mjs' => 'text/javascript', 'webp' => 'image/webp', 'svg' => 'image/svg+xml'))
    next
  end
  out, err, _ = Open3.capture3(JSC, '-m', 'dev/render.mjs', '--', req.path, req.query_string ? '?' + req.query_string : '', chdir: ROOT)
  head, body = out.split("\n", 2)
  meta = JSON.parse(head) rescue (res.status = 500; res.body = "<pre>#{err}\n#{out}</pre>"; next)
  res.status = meta['status']
  if meta['location'] != '' then res['Location'] = meta['location'] else res['Content-Type'] = meta['type']; res.body = body.to_s end
end
trap('INT') { s.shutdown }; trap('TERM') { s.shutdown }
s.start
