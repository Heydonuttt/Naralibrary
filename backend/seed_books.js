require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');

const books = [
    // ===== วรรณกรรม (Literature) =====
    {
        title: 'ลูกอีสาน',
        author: 'คำพูน บุญทวี',
        description: 'นิยายที่สะท้อนวิถีชีวิตชาวอีสานในอดีต รางวัลซีไรต์ปี 2522',
        category: 'Literature',
        status: 'available',
        image: ''
    },
    {
        title: 'เรื่องของจัน ดารา',
        author: 'อุษณา เพลิงธรรม',
        description: 'นิยายดราม่าครอบครัวที่โด่งดังที่สุดเรื่องหนึ่งของไทย',
        category: 'Literature',
        status: 'available',
        image: ''
    },
    {
        title: 'ผู้ชนะสิบทิศ',
        author: 'ยาขอบ',
        description: 'นิยายอิงประวัติศาสตร์พม่าที่ได้รับความนิยมสูงสุด',
        category: 'Literature',
        status: 'available',
        image: ''
    },
    {
        title: 'สี่แผ่นดิน',
        author: 'ม.ร.ว.คึกฤทธิ์ ปราโมช',
        description: 'นิยายอิงประวัติศาสตร์ไทยตั้งแต่รัชกาลที่ 5 ถึงรัชกาลที่ 8',
        category: 'Literature',
        status: 'available',
        image: ''
    },

    // ===== มังงะ (Manga) =====
    {
        title: 'One Piece Vol.1',
        author: 'Eiichiro Oda',
        description: 'การผจญภัยของลูฟี่และลูกเรือโจรสลัดหมวกฟาง',
        category: 'Manga',
        status: 'available',
        image: ''
    },
    {
        title: 'Naruto Vol.1',
        author: 'Masashi Kishimoto',
        description: 'เรื่องราวของนารูโตะ นินจาหนุ่มผู้ฝันอยากเป็นโฮคาเงะ',
        category: 'Manga',
        status: 'available',
        image: ''
    },
    {
        title: 'Demon Slayer Vol.1',
        author: 'Koyoharu Gotouge',
        description: 'ทันจิโร่ออกเดินทางล่าปีศาจเพื่อช่วยน้องสาว',
        category: 'Manga',
        status: 'available',
        image: ''
    },
    {
        title: 'Attack on Titan Vol.1',
        author: 'Hajime Isayama',
        description: 'มนุษยชาติต่อสู้เพื่อความอยู่รอดจากไททัน',
        category: 'Manga',
        status: 'available',
        image: ''
    },
    {
        title: 'Jujutsu Kaisen Vol.1',
        author: 'Gege Akutami',
        description: 'ยูจิ อิทาโดริกลืนนิ้วของซูคุนะและเข้าสู่โลกของมนตราคาถา',
        category: 'Manga',
        status: 'available',
        image: ''
    },

    // ===== เทคโนโลยี (Technology) =====
    {
        title: 'Clean Code',
        author: 'Robert C. Martin',
        description: 'คู่มือการเขียนโค้ดที่สะอาดและอ่านง่าย',
        category: 'Technology',
        status: 'available',
        image: ''
    },
    {
        title: 'JavaScript: The Good Parts',
        author: 'Douglas Crockford',
        description: 'เรียนรู้ส่วนที่ดีที่สุดของ JavaScript',
        category: 'Technology',
        status: 'available',
        image: ''
    },
    {
        title: 'Python Crash Course',
        author: 'Eric Matthes',
        description: 'หนังสือเรียน Python สำหรับผู้เริ่มต้น',
        category: 'Technology',
        status: 'available',
        image: ''
    },
    {
        title: 'The Pragmatic Programmer',
        author: 'David Thomas & Andrew Hunt',
        description: 'คู่มือสำหรับนักพัฒนาซอฟต์แวร์มืออาชีพ',
        category: 'Technology',
        status: 'available',
        image: ''
    },
    {
        title: 'React Up & Running',
        author: 'Stoyan Stefanov',
        description: 'เรียนรู้การพัฒนาเว็บแอปด้วย React',
        category: 'Technology',
        status: 'available',
        image: ''
    },

    // ===== คอมพิวเตอร์ (Computer) =====
    {
        title: 'Introduction to Algorithms',
        author: 'Thomas H. Cormen',
        description: 'หนังสือ Algorithm ที่ครอบคลุมและเป็นที่นิยมทั่วโลก',
        category: 'Computer',
        status: 'available',
        image: ''
    },
    {
        title: 'Computer Networks',
        author: 'Andrew S. Tanenbaum',
        description: 'เรียนรู้พื้นฐานเครือข่ายคอมพิวเตอร์อย่างละเอียด',
        category: 'Computer',
        status: 'available',
        image: ''
    },
    {
        title: 'Operating System Concepts',
        author: 'Abraham Silberschatz',
        description: 'หลักการทำงานของระบบปฏิบัติการ',
        category: 'Computer',
        status: 'available',
        image: ''
    },
    {
        title: 'Database System Concepts',
        author: 'Abraham Silberschatz',
        description: 'แนวคิดและหลักการออกแบบฐานข้อมูล',
        category: 'Computer',
        status: 'available',
        image: ''
    },
    {
        title: 'Computer Architecture',
        author: 'John L. Hennessy',
        description: 'สถาปัตยกรรมคอมพิวเตอร์สมัยใหม่',
        category: 'Computer',
        status: 'available',
        image: ''
    },

    // ===== ธุรกิจ (Business) =====
    {
        title: 'Rich Dad Poor Dad',
        author: 'Robert T. Kiyosaki',
        description: 'หนังสือการเงินส่วนบุคคลยอดนิยมที่สอนแนวคิดเรื่องเงิน',
        category: 'Business',
        status: 'available',
        image: ''
    },
    {
        title: 'The Lean Startup',
        author: 'Eric Ries',
        description: 'วิธีสร้างธุรกิจสตาร์ทอัพให้ประสบความสำเร็จ',
        category: 'Business',
        status: 'available',
        image: ''
    },
    {
        title: 'Zero to One',
        author: 'Peter Thiel',
        description: 'แนวคิดการสร้างนวัตกรรมและธุรกิจที่ไม่เหมือนใคร',
        category: 'Business',
        status: 'available',
        image: ''
    },
    {
        title: 'Good to Great',
        author: 'Jim Collins',
        description: 'ทำไมบางบริษัทถึงก้าวกระโดดจากดีสู่ยิ่งใหญ่',
        category: 'Business',
        status: 'available',
        image: ''
    },
    {
        title: 'Think and Grow Rich',
        author: 'Napoleon Hill',
        description: 'หลักการคิดและทำให้มั่งคั่งที่ยังคงเป็นอมตะ',
        category: 'Business',
        status: 'available',
        image: ''
    },

    // ===== ประวัติศาสตร์ (History) =====
    {
        title: 'Sapiens: A Brief History of Humankind',
        author: 'Yuval Noah Harari',
        description: 'ประวัติศาสตร์มนุษยชาติตั้งแต่ยุคหินจนถึงปัจจุบัน',
        category: 'History',
        status: 'available',
        image: ''
    },
    {
        title: 'ประวัติศาสตร์ไทย',
        author: 'เดวิด เค. วัยอาจ',
        description: 'ประวัติศาสตร์ชาติไทยตั้งแต่สมัยสุโขทัยจนถึงปัจจุบัน',
        category: 'History',
        status: 'available',
        image: ''
    },
    {
        title: 'Guns, Germs, and Steel',
        author: 'Jared Diamond',
        description: 'ทำไมบางสังคมถึงครองโลก - มุมมองประวัติศาสตร์โลก',
        category: 'History',
        status: 'available',
        image: ''
    },
    {
        title: 'A Short History of Nearly Everything',
        author: 'Bill Bryson',
        description: 'ประวัติศาสตร์วิทยาศาสตร์ที่อ่านสนุกและเข้าใจง่าย',
        category: 'History',
        status: 'available',
        image: ''
    },
    {
        title: 'The Art of War',
        author: 'Sun Tzu',
        description: 'ตำราพิชัยสงครามโบราณที่ยังคงใช้ได้ในปัจจุบัน',
        category: 'History',
        status: 'available',
        image: ''
    }
];

const seedBooks = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: 'naralibrary'
        });
        console.log('MongoDB Connected to naralibrary for seeding...');

        // Clear existing books
        await Book.deleteMany();
        console.log('Existing books cleared.');

        // Add new books
        await Book.insertMany(books);
        console.log('Sample books added successfully!');
        console.log(`Total books added: ${books.length}`);

        // Show count per category
        const categories = ['Literature', 'Manga', 'Technology', 'Computer', 'Business', 'History'];
        for (const cat of categories) {
            const count = books.filter(b => b.category === cat).length;
            console.log(`  - ${cat}: ${count} books`);
        }

        process.exit();
    } catch (error) {
        console.error('Error seeding books:', error);
        process.exit(1);
    }
};

seedBooks();
