const http = require('http'), fs = require('fs'), path = require('path');
const db = require('./db');
const PUB = __dirname; const ALLOWED = ['index.html','style.css','app.js'];
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml'};
const json = (res, code, obj) => { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(obj)); };
const body = req => new Promise(r => { let b=''; req.on('data', c => { b += c; if (b.length > 1e5) req.destroy(); }); req.on('end', () => { try { r(JSON.parse(b||'{}')); } catch { r(null); } }); });

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/categories' && req.method === 'GET')
    return json(res, 200, db.prepare('SELECT * FROM categories').all());
  if (u.pathname === '/api/products' && req.method === 'GET') {
    const cat = u.searchParams.get('category'), q = u.searchParams.get('q');
    let sql = 'SELECT * FROM products WHERE 1=1'; const a = [];
    if (cat) { sql += ' AND category_id=?'; a.push(+cat); }
    if (q) { sql += ' AND (name LIKE ? OR description LIKE ?)'; a.push('%'+q+'%','%'+q+'%'); }
    return json(res, 200, db.prepare(sql).all(...a));
  }
  if (u.pathname === '/api/orders' && req.method === 'POST') {
    const b = await body(req);
    if (!b || !b.name || !b.phone || !b.address || !Array.isArray(b.items) || !b.items.length) return json(res, 400, {error:'بيانات ناقصة'});
    let total = 0; const lines = [];
    for (const it of b.items) {
      const p = db.prepare('SELECT * FROM products WHERE id=?').get(+it.id), qty = Math.floor(+it.qty);
      if (!p || !(qty > 0)) return json(res, 400, {error:'منتج غير صحيح'});
      if (p.requires_rx) return json(res, 400, {error:'"'+p.name+'" يحتاج روشتة، تواصل مع الصيدلية'});
      if (p.stock < qty) return json(res, 400, {error:'الكمية غير متاحة: '+p.name});
      total += p.price * qty; lines.push([p, qty]);
    }
    const oid = db.prepare('INSERT INTO orders(customer_name,phone,address,total) VALUES(?,?,?,?)').run(String(b.name).slice(0,100), String(b.phone).slice(0,30), String(b.address).slice(0,300), total).lastInsertRowid;
    for (const [p, qty] of lines) {
      db.prepare('INSERT INTO order_items(order_id,product_id,qty,price) VALUES(?,?,?,?)').run(oid, p.id, qty, p.price);
      db.prepare('UPDATE products SET stock=stock-? WHERE id=?').run(qty, p.id);
    }
    return json(res, 201, {order_id: Number(oid), total});
  }
  if (u.pathname.startsWith('/api/')) return json(res, 404, {error:'not found'});
  let n = u.pathname.slice(1); if (!ALLOWED.includes(n)) n = 'index.html'; const f = path.join(PUB, n);
  res.writeHead(200, {'Content-Type': types[path.extname(f)] || 'application/octet-stream'});
  fs.createReadStream(f).pipe(res);
}).listen(process.env.PORT || 3000, () => console.log('up'));
