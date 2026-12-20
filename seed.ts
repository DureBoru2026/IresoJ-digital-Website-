import { db } from './src/lib/firebase.js';
import { doc, setDoc } from 'firebase/firestore';

const products = [
  {
    id: 'prod_maint_1',
    title: 'Computer Hardware Diagnostics & Software Troubleshooting',
    category: 'maintenance',
    type: 'service',
    description: 'Comprehensive hardware diagnostic check and full operating system optimization, including driver updates and system security patch installation.',
    price: 350,
    imageUrl: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?auto=format&fit=crop&w=600&q=80',
    stock: null,
  },
  {
    id: 'prod_maint_2',
    title: 'Operating System Installation & Driver Setup',
    category: 'maintenance',
    type: 'service',
    description: 'Fresh installation of Windows 10/11 or Ubuntu Linux, fully activated with official drivers, essential utility software, and office suite apps pre-installed.',
    price: 500,
    imageUrl: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=600&q=80',
    stock: null,
  },
  {
    id: 'prod_maint_3',
    title: 'Laptop Hardware Repair & Dust Cleaning',
    category: 'maintenance',
    type: 'service',
    description: 'Professional cleaning of cooling fans, replacement of thermal paste to reduce overheating, keyboard swaps, and screen replacement for major brands.',
    price: 800,
    imageUrl: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&w=600&q=80',
    stock: null,
  },
  // 2. Print & Publish
  {
    id: 'prod_print_1',
    title: 'Professional High-Speed Document Printing & Copying',
    category: 'print_publish',
    type: 'service',
    description: 'High-quality monochrome or color document printing, duplex copying, and binding (spiral/hardcover) for books, reports, or research papers.',
    price: 3, // Per page
    imageUrl: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=600&q=80',
    stock: null,
  },
  {
    id: 'prod_print_2',
    title: 'Custom Graphic Design & Corporate Logo Creation',
    category: 'print_publish',
    type: 'service',
    description: 'Stunning brand identities, modern business logos, banners, flyers, and publication layouts created by our skilled designer team.',
    price: 1200,
    imageUrl: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=600&q=80',
    stock: null,
  },
  // 3. Short Basic Training
  {
    id: 'prod_train_1',
    title: 'Introduction to Computers & Windows (1-Week)',
    category: 'training',
    type: 'service',
    description: 'An introductory practical course for absolute beginners. Teaches file management, system configuration, typing skills, and fundamental operating system usage.',
    price: 750,
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
    stock: null,
  },
  {
    id: 'prod_train_2',
    title: 'Microsoft Office Suite Mastery (2-Weeks)',
    category: 'training',
    type: 'service',
    description: 'In-depth practical training on Word formatting, Excel spreadsheets (formulas, charts, pivot tables), and highly professional PowerPoint presentations.',
    price: 1500,
    imageUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80',
    stock: null,
  },
  // 4. Sales Section (Hardware, Digital, Premium Leather)
  {
    id: 'prod_sales_1',
    title: 'Premium Refurbished HP EliteBook 840 G5',
    category: 'sales',
    type: 'physical',
    description: 'High-performance professional laptop. Intel Core i5 8th Gen, 8GB DDR4 RAM, 256GB SSD, 14-inch Full HD display. Comes with windows 11 pre-installed and 3-month store warranty.',
    price: 24500,
    imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
    stock: 5,
    specifications: 'Intel Core i5-8350U | 8GB RAM | 256GB NVMe SSD | Backlit Keyboard | Fingerprint Sensor | 3 Months Warranty',
  },
  {
    id: 'prod_sales_2',
    title: 'Handmade Genuine Leather Wallet (Tan Brown)',
    category: 'sales',
    type: 'physical',
    description: 'Exquisite, full-grain genuine Ethiopian leather bi-fold wallet. Crafted by local artisans, featuring 6 card slots, a spacious cash compartment, and beautiful hand-stitched detailing. Developing a rich, personalized patina over time.',
    price: 1250,
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=80',
    stock: 12,
    specifications: '100% Full-Grain Ethiopian Leather | Heavy-Duty Waxed Thread | Bi-Fold Design | 6 Card Pockets | Dimension: 11cm x 9cm',
  },
  {
    id: 'prod_sales_3',
    title: 'Premium Leather Laptop Sleeve (14-inch)',
    category: 'sales',
    type: 'physical',
    description: 'Custom-designed heavy-duty genuine leather laptop sleeve. Lined with soft felt lining to prevent scratches. Fastened with elegant brass snaps. Perfect companion for HP EliteBook or MacBook Air.',
    price: 2800,
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
    stock: 8,
    specifications: 'Thick Genuine Cowhide Leather | Shockproof Soft Felt Interior | Brass Secure Snap Closures | Fits 13" - 14" Laptops',
  },
  {
    id: 'prod_sales_4',
    title: 'Professional Resume & Cover Letter Template',
    category: 'sales',
    type: 'digital',
    description: 'Minimalist, highly effective ATS-friendly Microsoft Word resume and cover letter template, proven to convert job applications into interviews.',
    price: 150,
    imageUrl: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=600&q=80',
    stock: null,
  },
  {
    id: 'prod_phone_1',
    title: 'Samsung Galaxy A55 5G (Awesome Navy, 256GB / 8GB RAM)',
    category: 'sales',
    type: 'physical',
    description: 'Original brand-new Samsung Galaxy A55 5G. Features a gorgeous 6.6" 120Hz Super AMOLED display, 50MP OIS triple camera system, 5000mAh battery with 25W fast charging, IP67 water/dust resistance, and metal frame. Includes 1-year store warranty.',
    price: 38500,
    imageUrl: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=600&q=80',
    stock: 6,
    specifications: 'Samsung Exynos 1480 4nm | 8GB RAM + 256GB ROM | 50MP OIS + 12MP Ultra-wide + 5MP Macro | 5000mAh Battery | Gorilla Glass Victus+ | Dual SIM 5G',
  },
  {
    id: 'prod_phone_2',
    title: 'Tecno Camon 30 Pro 5G (Iceland Silver, 512GB / 12GB RAM)',
    category: 'sales',
    type: 'physical',
    description: 'Flagship mobile photography powerhouse equipped with Sony IMX890 50MP OIS sensor, 144Hz AMOLED screen, 70W Ultra Fast Charger included in box, and Dolby Atmos dual speakers. Ultra-fast performance for telebirr, CBE Birr, and gaming.',
    price: 32000,
    imageUrl: 'https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=600&q=80',
    stock: 8,
    specifications: 'MediaTek Dimensity 8200 Ultimate (4nm) | 12GB LPDDR5X RAM | 512GB UFS 3.1 Storage | 70W Fast Charging | 50MP Eye-AF Front & Back | 1-Year Warranty',
  },
  {
    id: 'prod_phone_3',
    title: 'Infinix Note 40 Pro+ 5G (Vintage Green Eco-Leather, 256GB)',
    category: 'sales',
    type: 'physical',
    description: 'Premium curved 120Hz AMOLED smartphone with magnetic wireless charging support (MagKit), 108MP OIS Super-Zoom camera, Cheetah X1 power management chip, and sound by JBL. Luxury hand-feel with anti-scratch eco-leather finish.',
    price: 29800,
    imageUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80',
    stock: 5,
    specifications: '100W All-Round FastCharge + 20W Wireless MagCharge | 108MP OIS Camera | 12GB + 12GB Extended RAM | 256GB ROM | 3D Curved 120Hz AMOLED | JBL Audio',
  },
  {
    id: 'prod_phone_4',
    title: 'Xiaomi Redmi Note 13 Pro (Midnight Black, 256GB / 8GB RAM)',
    category: 'sales',
    type: 'physical',
    description: 'Crisp 200MP ultra-clear camera phone with lossless 4x in-sensor zoom, 67W Turbo Charge (50% in 16 mins), ultra-slim bezel 120Hz AMOLED display, in-display fingerprint scanner, and high-durability Corning Gorilla Glass 5.',
    price: 26500,
    imageUrl: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=600&q=80',
    stock: 7,
    specifications: '200MP OIS Camera | 67W Turbo Charge | 8GB RAM + 256GB Storage | 5000mAh Battery | Snapdragon 7s Gen 2 | Dual Speakers with Dolby Atmos',
  },
  {
    id: 'prod_phone_5',
    title: 'Apple iPhone 13 (Midnight, 128GB - Original Grade A+)',
    category: 'sales',
    type: 'physical',
    description: 'Original Apple iPhone 13 in pristine condition. Super Retina XDR OLED display, A15 Bionic chip with unbelievable speed, Cinematic mode 4K video recording, Face ID, 100% battery health, and factory unlocked for all Ethiopian networks.',
    price: 58000,
    imageUrl: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80',
    stock: 3,
    specifications: 'Apple A15 Bionic | 128GB NVMe | Super Retina XDR OLED (Ceramic Shield) | Dual 12MP Cameras (Sensor-shift OIS) | 6 Months Store Warranty',
  },
  {
    id: 'prod_phone_infinix_hot10',
    title: 'Infinix Hot 10 (Original Certified - 64GB / 4GB RAM)',
    category: 'sales',
    type: 'physical',
    description: 'Original Infinix Hot 10 as advertised by Jemal 9056 (Soof-Umar Media). Features a large 6.78" HD+ display, 5000mAh battery for all-day usage, 13MP+8MP camera setup, Android OS, and reliable performance. Contact: 0903971666 / 0995852194.',
    price: 6500,
    imageUrl: '/assets/aistudio/file_0000000005e082088eadb41adfa7fa04_e4154e22.png',
    stock: 10,
    specifications: 'Android OS | RAM: 2GB / 4GB | Storage: 32GB / 64GB | Camera: 13MP + 8MP | Battery: 5000mAh | Display: 6.78" HD+ | Telegram: t.me/jemal9056',
  },
  {
    id: 'prod_phone_6',
    title: '65W GaN Fast Charger & 100W Type-C Braided Cable Kit',
    category: 'sales',
    type: 'physical',
    description: 'Compact high-efficiency Gallium Nitride (GaN) fast wall charger with dual USB-C + USB-A ports. Capable of charging laptops, MacBooks, Samsung, iPhone, and Tecno devices at maximum full speed safely without overheating.',
    price: 1450,
    imageUrl: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80',
    stock: 25,
    specifications: '65W GaN III Tech | 2x USB-C + 1x USB-A | PD 3.0 / QC 4.0 Support | Built-in Multi-Protection Chip | 1.5m 100W Nylon Braided Cable Included',
  },
  {
    id: 'prod_sales_5',
    title: 'Mobile Air Time Card (Ethio telecom)',
    category: 'sales',
    type: 'digital',
    description: 'Digital voucher code for Ethio telecom mobile airtime top-up. Instantly delivered to your phone number.',
    price: 100,
    imageUrl: 'https://images.unsplash.com/photo-1580927752452-89d86da3fa0a?auto=format&fit=crop&w=600&q=80',
    stock: 50,
  },
  {
    id: 'prod_sales_6',
    title: 'Mobile Air Time Card (Safaricom)',
    category: 'sales',
    type: 'digital',
    description: 'Digital voucher code for Safaricom Ethiopia mobile airtime top-up. Fast and reliable delivery.',
    price: 100,
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
    stock: 50,
  }
];

const announcements = [
  {
    id: 'ann_1',
    title: 'Grand Launch of ES Digital CSC Online Platform!',
    content: 'We are excited to launch our fully digitalized platform for Kore Town residents. Customers can now browse hardware catalogs, book repair appointments, purchase genuine Ethiopian leather accessories, and log transaction references online with telebirr and CBE Birr. Visit us at our physical location in Kore Woreda!',
    date: '2026-07-15T10:00:00.000Z',
    author: 'Jemal Ireso (Manager)',
  },
  {
    id: 'ann_2',
    title: 'New Stock Alert: Premium Genuine Leather Accessories Available',
    content: 'We have received a gorgeous shipment of locally hand-crafted, premium-grade genuine leather wallets and laptop sleeves in tan and chestnut brown. These accessories exhibit incredible tactile durability and look elegant alongside computers. Special discounts available for student buyers this week!',
    date: '2026-07-16T14:30:00.000Z',
    author: 'Management Team',
  },
];

const now = new Date();
const todayISO = now.toISOString();
const yesterdayISO = new Date(now.getTime() - 86400000).toISOString();
const twoDaysAgoISO = new Date(now.getTime() - 2 * 86400000).toISOString();
const threeDaysAgoISO = new Date(now.getTime() - 3 * 86400000).toISOString();

const transactions = [
  {
    id: 'tx_seed_1',
    referenceNumber: 'TEL-8472910384',
    paymentGateway: 'telebirr',
    customerName: 'Abebe Kebede',
    customerPhone: '+251911223344',
    amount: 38500,
    purpose: 'Samsung Galaxy A55 5G Phone Purchase',
    date: todayISO,
    status: 'approved',
    notes: 'Telebirr QR payment confirmed at Kore Town store counter.'
  },
  {
    id: 'tx_seed_2',
    referenceNumber: 'CBE-9948271049',
    paymentGateway: 'CBE Birr',
    customerName: 'Sara Mohammed',
    customerPhone: '+251922334455',
    amount: 1250,
    purpose: 'Handmade Genuine Leather Wallet (Tan Brown)',
    date: todayISO,
    status: 'approved',
    notes: 'CBE Birr mobile transfer verified.'
  },
  {
    id: 'tx_seed_3',
    referenceNumber: 'TEL-1029384756',
    paymentGateway: 'telebirr',
    customerName: 'Dawit Tekle',
    customerPhone: '+251933445566',
    amount: 500,
    purpose: 'Operating System Installation & Driver Setup',
    date: yesterdayISO,
    status: 'approved',
    notes: 'System optimized and Windows activated.'
  },
  {
    id: 'tx_seed_4',
    referenceNumber: 'CBE-5566778899',
    paymentGateway: 'CBE Birr',
    customerName: 'Jamal Fano Haji',
    customerPhone: '+251903971666',
    amount: 24500,
    purpose: 'Refurbished HP EliteBook 840 G5 Laptop',
    date: twoDaysAgoISO,
    status: 'approved',
    notes: 'Full payment received. 3-month warranty card issued.'
  },
  {
    id: 'tx_seed_5',
    referenceNumber: 'TEL-6677889900',
    paymentGateway: 'telebirr',
    customerName: 'Hassen Ahmed',
    customerPhone: '+251944556677',
    amount: 800,
    purpose: 'Laptop Hardware Repair & Dust Cleaning',
    date: threeDaysAgoISO,
    status: 'approved',
    notes: 'Thermal paste renewed.'
  },
  {
    id: 'tx_seed_6',
    referenceNumber: 'TEL-3344556677',
    paymentGateway: 'telebirr',
    customerName: 'Beti Solomon',
    customerPhone: '+251955667788',
    amount: 29800,
    purpose: 'Infinix Note 40 Pro+ 5G (Green)',
    date: todayISO,
    status: 'pending',
    notes: 'Pending cashier verification for telebirr SMS code.'
  }
];

const bookings = [
  {
    id: 'bk_seed_1',
    customerName: 'Kiya Abera',
    customerPhone: '+251911998877',
    customerEmail: 'kiya.abera@gmail.com',
    serviceId: 'prod_maint_1',
    serviceTitle: 'Computer Hardware Diagnostics & Software Troubleshooting',
    bookingDate: todayISO.split('T')[0],
    bookingTime: '10:30 AM',
    notes: 'Laptop turns off intermittently under heavy video rendering.',
    status: 'confirmed',
    paymentStatus: 'paid',
    date: todayISO
  },
  {
    id: 'bk_seed_2',
    customerName: 'Tolosa Kenesa',
    customerPhone: '+251922887766',
    customerEmail: 'tolosa.ken@gmail.com',
    serviceId: 'prod_print_2',
    serviceTitle: 'Custom Graphic Design & Corporate Logo Creation',
    bookingDate: todayISO.split('T')[0],
    bookingTime: '02:00 PM',
    notes: 'Needs logo, banners, and brochures for new business in Kore Town.',
    status: 'pending',
    paymentStatus: 'unpaid',
    date: todayISO
  }
];

async function seed() {
  for (const p of products) {
    await setDoc(doc(db, 'products', p.id), p);
  }
  for (const a of announcements) {
    await setDoc(doc(db, 'announcements', a.id), a);
  }
  for (const t of transactions) {
    await setDoc(doc(db, 'transactions', t.id), t);
  }
  for (const b of bookings) {
    await setDoc(doc(db, 'bookings', b.id), b);
  }
  console.log("Seeding complete with transactions, bookings, and mobile products!");
}

seed().catch(console.error);
