import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MenuItem from '../models/MenuItem.js';
import User from '../models/User.js';

dotenv.config();

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');

    // Clear existing data
    await MenuItem.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Sample menu items
    const menuItems = [
      // Khmer Cuisine
      {
        name: 'Fish Amok',
        nameKhmer: 'អាម៉ុកត្រី',
        description: 'Traditional Khmer steamed fish curry in banana leaf',
        descriptionKhmer: 'ម្ហូបខ្មែរបុរាណ ត្រីចំហាយទឹកដោះគោក្នុងស្លឹកចេក',
        price: 12.99,
        category: 'Khmer Cuisine',
        image: '/images/menu/amok.jpg',
        isPopular: true,
        dietaryInfo: ['Gluten-Free'],
        preparationTime: 25,
        calories: 320
      },
      {
        name: 'Lok Lak',
        nameKhmer: 'ឡុកឡាក់',
        description: 'Stir-fried beef with onions and peppers, served with rice',
        descriptionKhmer: 'សាច់គោឆាជាមួយខ្ទឹម និងម្ទេស បរិភោគជាមួយបាយ',
        price: 14.99,
        category: 'Khmer Cuisine',
        image: '/images/menu/loklak.jpg',
        isPopular: true,
        dietaryInfo: ['Gluten-Free'],
        preparationTime: 20,
        calories: 450
      },
      {
        name: 'Cambodian Spring Rolls',
        nameKhmer: 'នំនឹង',
        description: 'Fresh spring rolls with vegetables and shrimp',
        descriptionKhmer: 'នំនឹងស្រស់ជាមួយបន្លែ និងបង្គារ',
        price: 8.99,
        category: 'Khmer Cuisine',
        image: '/images/menu/springrolls.jpg',
        isPopular: false,
        dietaryInfo: ['Gluten-Free'],
        preparationTime: 15,
        calories: 180
      },
      
      // International Dishes
      {
        name: 'Classic Burger',
        nameKhmer: 'ប៊ឺហ្គឺបុរាណ',
        description: 'Beef patty with lettuce, tomato, and special sauce',
        descriptionKhmer: 'សាច់គោបុកជាមួយស្ពៃក្តោប ប៉េងប៉ោង និងទឹកជ្រលក់ពិសេស',
        price: 11.99,
        category: 'International Dishes',
        image: '/images/menu/burger.jpg',
        isPopular: true,
        preparationTime: 18,
        calories: 520
      },
      {
        name: 'Caesar Salad',
        nameKhmer: 'សាឡាដស៊ីហ្សា',
        description: 'Fresh romaine lettuce with Caesar dressing and croutons',
        descriptionKhmer: 'ស្ពៃក្តោបស្រស់ជាមួយទឹកសាឡាដស៊ីហ្សា និងនំបុ័ងអាំង',
        price: 9.99,
        category: 'International Dishes',
        image: '/images/menu/caesar.jpg',
        dietaryInfo: ['Vegetarian'],
        preparationTime: 12,
        calories: 280
      },
      
      // Specialty Coffee
      {
        name: 'Traditional Khmer Coffee',
        nameKhmer: 'កាហ្វេខ្មែរបុរាណ',
        description: 'Strong Cambodian coffee with condensed milk',
        descriptionKhmer: 'កាហ្វេខ្មែរខាប់ជាមួយទឹកដោះគោផ្អែម',
        price: 4.99,
        category: 'Specialty Coffee',
        image: '/images/menu/khmer-coffee.jpg',
        isPopular: true,
        preparationTime: 8,
        calories: 150
      },
      {
        name: 'Cappuccino',
        nameKhmer: 'កាពីុចចីណូ',
        description: 'Espresso with steamed milk foam',
        descriptionKhmer: 'អេស្ប្រេស្សូជាមួយពពុះទឹកដោះគោ',
        price: 5.99,
        category: 'Specialty Coffee',
        image: '/images/menu/cappuccino.jpg',
        isPopular: false,
        preparationTime: 6,
        calories: 120
      },
      
      // Desserts
      {
        name: 'Mango Sticky Rice',
        nameKhmer: 'ស្ករត្នោតម្នាស់',
        description: 'Sweet sticky rice with fresh mango and coconut milk',
        descriptionKhmer: 'បាយដំណើបផ្អែមជាមួយម្នាស់ស្រស់ និងទឹកដោះគោ',
        price: 6.99,
        category: 'Desserts',
        image: '/images/menu/mango-sticky-rice.jpg',
        isPopular: true,
        isSeasonal: true,
        dietaryInfo: ['Vegan', 'Gluten-Free'],
        preparationTime: 10,
        calories: 340
      },
      {
        name: 'Chocolate Lava Cake',
        nameKhmer: 'នំចូកូឡាតឡាវ៉ា',
        description: 'Warm chocolate cake with molten center',
        descriptionKhmer: 'នំចូកូឡាតក្តៅជាមួយផ្នែកខាងក្នុងរលាយ',
        price: 7.99,
        category: 'Desserts',
        image: '/images/menu/lava-cake.jpg',
        isPopular: false,
        dietaryInfo: ['Vegetarian'],
        preparationTime: 15,
        calories: 420
      },
      
      // Signature Cocktails
      {
        name: 'Angkor Sunset',
        nameKhmer: 'ថ្ងៃលិចអង្គរ',
        description: 'Tropical fruit cocktail with rum and lime',
        descriptionKhmer: 'កុកតែលផ្លែឈើត្រូពិចជាមួយរ៉ូម និងក្រូចឆ្មារ',
        price: 9.99,
        category: 'Signature Cocktails',
        image: '/images/menu/angkor-sunset.jpg',
        isPopular: true,
        preparationTime: 8,
        calories: 220
      },
      {
        name: 'Temple Mojito',
        nameKhmer: 'ម៉ូហ្គីតូប្រាសាទ',
        description: 'Classic mojito with Cambodian twist',
        descriptionKhmer: 'ម៉ូហ្គីតូបុរាណជាមួយរសជាតិខ្មែរ',
        price: 8.99,
        category: 'Signature Cocktails',
        image: '/images/menu/temple-mojito.jpg',
        isPopular: false,
        dietaryInfo: ['Vegan'],
        preparationTime: 7,
        calories: 180
      }
    ];

    // Insert menu items
    await MenuItem.insertMany(menuItems);
    console.log(`✅ Inserted ${menuItems.length} menu items`);

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: process.env.ADMIN_EMAIL || 'admin@museumcafe.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'admin',
      isActive: true,
      permissions: {
        canManageMenu: true,
        canManageReservations: true,
        canViewReports: true,
        canManageUsers: true
      }
    });
    console.log('✅ Created admin user:', adminUser.email);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📝 Sample credentials:');
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'admin123'}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
