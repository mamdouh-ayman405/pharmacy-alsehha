const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(process.env.DB_PATH || __dirname + '/pharmacy.db');
db.exec(`
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY, name TEXT NOT NULL, icon TEXT);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, category_id INTEGER REFERENCES categories(id), name TEXT NOT NULL, description TEXT, price REAL NOT NULL, stock INTEGER DEFAULT 0, requires_rx INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, customer_name TEXT, phone TEXT, address TEXT, total REAL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY, order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), qty INTEGER, price REAL);
`);
if (db.prepare('SELECT COUNT(*) c FROM categories').get().c === 0) {
  const cats = [['مسكنات وخافضات حرارة',''],['فيتامينات ومكملات',''],['العناية بالبشرة',''],['الأم والطفل',''],['مستلزمات طبية',''],['برد وسعال','']];
  const ci = db.prepare('INSERT INTO categories(name,icon) VALUES(?,?)'); cats.forEach(c => ci.run(...c));
  const P = [
   [1,'بنادول إكسترا 24 قرص','مسكن للصداع وآلام الجسم وخافض للحرارة',38,120,0],
   [1,'بروفين 400 مجم 20 قرص','مضاد للالتهاب ومسكن للألم',32,90,0],
   [1,'كتافلام 50 مجم 20 قرص','مسكن لآلام العضلات والمفاصل',45,60,0],
   [2,'فيتامين سي 1000 مجم فوار','دعم المناعة، 20 قرص فوار',85,70,0],
   [2,'أوميجا 3 كبسولات 60','لصحة القلب والمخ',210,40,0],
   [2,'مالتي فيتامين يومي 30 قرص','فيتامينات ومعادن أساسية',140,55,0],
   [3,'كريم مرطب للبشرة الجافة 100 مل','ترطيب عميق لمدة 24 ساعة',95,45,0],
   [3,'واقي شمس SPF 50 مل 50','حماية عالية للبشرة الحساسة',180,35,0],
   [3,'غسول للبشرة الدهنية 150 مل','تنظيف لطيف ويقلل اللمعان',110,50,0],
   [4,'لبن أطفال مرحلة 1 - 400 جم','للرضع من الولادة حتى 6 شهور',165,30,0],
   [4,'كريم التهاب الحفاض 50 جم','حماية وتهدئة بشرة الطفل',55,80,0],
   [4,'شراب مغذي للأطفال 120 مل','فيتامينات للنمو',60,40,0],
   [5,'جهاز قياس ضغط رقمي','قياس دقيق مع ذاكرة للقراءات',650,15,0],
   [5,'جهاز قياس سكر + 25 شريط','قياس سريع للسكر في الدم',420,20,0],
   [5,'ترمومتر رقمي','قراءة في 10 ثواني',50,100,0],
   [6,'شراب كحة جاف 120 مل','لتهدئة الكحة الجافة',48,65,0],
   [6,'قطرة أنف سلين','لعلاج احتقان الأنف',22,110,0],
   [6,'مضاد حيوي (بوصفة طبية)','يُصرف بوصفة طبية فقط',70,25,1]
  ];
  const pi = db.prepare('INSERT INTO products(category_id,name,description,price,stock,requires_rx) VALUES(?,?,?,?,?,?)'); P.forEach(p => pi.run(...p));
}
module.exports = db;
