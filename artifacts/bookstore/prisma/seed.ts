/**
 * Database seed script.
 * Creates sample categories, books, and user accounts.
 *
 * Run with: pnpm db:seed
 * (from artifacts/bookstore directory)
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data (order matters due to foreign keys)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.book.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // ─── Users ────────────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@bookstore.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const user1 = await prisma.user.create({
    data: {
      name: "Jane Reader",
      email: "user@bookstore.com",
      password: userPassword,
      role: "USER",
    },
  });

  await prisma.user.create({
    data: {
      name: "Alex Smith",
      email: "alex@example.com",
      password: await bcrypt.hash("pass1234", 10),
      role: "USER",
    },
  });

  console.log(`✓ Created ${3} users`);

  // ─── Categories ───────────────────────────────────────────────────────────
  const categoryData = [
    { name: "Fiction", slug: "fiction" },
    { name: "Science Fiction", slug: "science-fiction" },
    { name: "Mystery & Thriller", slug: "mystery-thriller" },
    { name: "Romance", slug: "romance" },
    { name: "Non-Fiction", slug: "non-fiction" },
    { name: "History", slug: "history" },
    { name: "Science", slug: "science" },
    { name: "Technology", slug: "technology" },
    { name: "Self-Help", slug: "self-help" },
    { name: "Biography", slug: "biography" },
  ];

  const categories: Record<string, { id: number }> = {};
  for (const cat of categoryData) {
    const created = await prisma.category.create({ data: cat });
    categories[cat.slug] = created;
  }

  console.log(`✓ Created ${categoryData.length} categories`);

  // ─── Books ────────────────────────────────────────────────────────────────
  // Using Open Library covers (public domain) and Unsplash placeholders
  const books = [
    {
      title: "To Kill a Mockingbird",
      author: "Harper Lee",
      description:
        "A powerful story of racial injustice and moral growth in the American South, told through the eyes of young Scout Finch. A timeless classic of American literature that has won the Pulitzer Prize.",
      price: 12.99,
      stock: 45,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780061743528-L.jpg",
      isbn: "9780061743528",
      pages: 376,
      publisher: "Harper Perennial",
      publishedAt: "1960",
      categoryId: categories["fiction"].id,
    },
    {
      title: "1984",
      author: "George Orwell",
      description:
        "A chilling dystopian novel set in a totalitarian society where Big Brother watches everything. Winston Smith struggles to maintain his humanity in a world of perpetual war, omnipresent government surveillance, and public manipulation.",
      price: 10.99,
      stock: 60,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
      isbn: "9780451524935",
      pages: 328,
      publisher: "Signet Classic",
      publishedAt: "1949",
      categoryId: categories["fiction"].id,
    },
    {
      title: "Dune",
      author: "Frank Herbert",
      description:
        "Set in the distant future amidst a feudal interstellar society, Dune tells the story of young Paul Atreides, whose family accepts the stewardship of the desert planet Arrakis. An epic science fiction masterpiece.",
      price: 14.99,
      stock: 30,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780441013593-L.jpg",
      isbn: "9780441013593",
      pages: 688,
      publisher: "Ace Books",
      publishedAt: "1965",
      categoryId: categories["science-fiction"].id,
    },
    {
      title: "The Hitchhiker's Guide to the Galaxy",
      author: "Douglas Adams",
      description:
        "The comedic science fiction adventure that follows Arthur Dent as he travels through space after Earth is destroyed to make way for a hyperspace bypass. Hilarious and thought-provoking in equal measure.",
      price: 11.99,
      stock: 55,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780345391803-L.jpg",
      isbn: "9780345391803",
      pages: 224,
      publisher: "Del Rey",
      publishedAt: "1979",
      categoryId: categories["science-fiction"].id,
    },
    {
      title: "The Girl with the Dragon Tattoo",
      author: "Stieg Larsson",
      description:
        "A gripping crime thriller following journalist Mikael Blomkvist and hacker Lisbeth Salander as they investigate a decades-old disappearance in a wealthy Swedish family. The first in the legendary Millennium series.",
      price: 13.99,
      stock: 40,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780307454546-L.jpg",
      isbn: "9780307454546",
      pages: 672,
      publisher: "Vintage Crime",
      publishedAt: "2005",
      categoryId: categories["mystery-thriller"].id,
    },
    {
      title: "Gone Girl",
      author: "Gillian Flynn",
      description:
        "On the morning of their fifth wedding anniversary, Nick Dunne's wife Amy disappears. As the investigation unfolds, nothing is what it seems in this psychological thriller that keeps you guessing until the final page.",
      price: 12.99,
      stock: 35,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780307588364-L.jpg",
      isbn: "9780307588364",
      pages: 432,
      publisher: "Crown Publishers",
      publishedAt: "2012",
      categoryId: categories["mystery-thriller"].id,
    },
    {
      title: "Pride and Prejudice",
      author: "Jane Austen",
      description:
        "The classic romantic novel featuring Elizabeth Bennet and Mr. Darcy as they navigate their complex relationship against a backdrop of English society in the early 19th century. A landmark of English literature.",
      price: 8.99,
      stock: 70,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg",
      isbn: "9780141439518",
      pages: 432,
      publisher: "Penguin Classics",
      publishedAt: "1813",
      categoryId: categories["romance"].id,
    },
    {
      title: "Sapiens: A Brief History of Humankind",
      author: "Yuval Noah Harari",
      description:
        "A sweeping account of the history of humankind, from the Stone Age to the twenty-first century. Harari explores how Homo sapiens came to rule the world and examines the revolutions that have shaped our species.",
      price: 16.99,
      stock: 50,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg",
      isbn: "9780062316097",
      pages: 464,
      publisher: "Harper",
      publishedAt: "2011",
      categoryId: categories["non-fiction"].id,
    },
    {
      title: "A Brief History of Time",
      author: "Stephen Hawking",
      description:
        "Stephen Hawking's landmark book on modern physics made accessible to the general reader. Explores the nature of space, time, black holes, and the origin of the universe in clear, engaging prose.",
      price: 13.99,
      stock: 45,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780553380163-L.jpg",
      isbn: "9780553380163",
      pages: 212,
      publisher: "Bantam Books",
      publishedAt: "1988",
      categoryId: categories["science"].id,
    },
    {
      title: "Clean Code",
      author: "Robert C. Martin",
      description:
        "A comprehensive guide to writing clean, maintainable software code. Robert Martin shares best practices and principles that lead to software craftsmanship. Essential reading for every software developer.",
      price: 39.99,
      stock: 25,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
      isbn: "9780132350884",
      pages: 464,
      publisher: "Prentice Hall",
      publishedAt: "2008",
      categoryId: categories["technology"].id,
    },
    {
      title: "Atomic Habits",
      author: "James Clear",
      description:
        "A ground-breaking guide on how tiny changes in behavior can lead to remarkable results. James Clear reveals practical strategies for forming good habits, breaking bad ones, and mastering the tiny behaviors that lead to success.",
      price: 17.99,
      stock: 65,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
      isbn: "9780735211292",
      pages: 320,
      publisher: "Avery",
      publishedAt: "2018",
      categoryId: categories["self-help"].id,
    },
    {
      title: "The Diary of a Young Girl",
      author: "Anne Frank",
      description:
        "One of the most moving and widely read first-hand accounts of the Holocaust, Anne Frank's diary is an unforgettable account of a Jewish girl hiding from the Nazis with her family in German-occupied Amsterdam.",
      price: 9.99,
      stock: 80,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780553577129-L.jpg",
      isbn: "9780553577129",
      pages: 368,
      publisher: "Bantam Books",
      publishedAt: "1947",
      categoryId: categories["biography"].id,
    },
    {
      title: "Guns, Germs, and Steel",
      author: "Jared Diamond",
      description:
        "A brilliant work answering the question of why some peoples conquered others. Diamond examines the rise and fall of civilizations and explains why Eurasian peoples came to dominate the world.",
      price: 15.99,
      stock: 35,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780393317558-L.jpg",
      isbn: "9780393317558",
      pages: 528,
      publisher: "W. W. Norton",
      publishedAt: "1997",
      categoryId: categories["history"].id,
    },
    {
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      description:
        "Bilbo Baggins is a hobbit who enjoys a comfortable, unambitious life until a wizard and a company of dwarves arrive and sweep him on an adventure. The prequel to The Lord of the Rings.",
      price: 13.99,
      stock: 55,
      imageUrl: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
      isbn: "9780547928227",
      pages: 310,
      publisher: "Houghton Mifflin Harcourt",
      publishedAt: "1937",
      categoryId: categories["fiction"].id,
    },
  ];

  for (const book of books) {
    await prisma.book.create({ data: book });
  }

  console.log(`✓ Created ${books.length} books`);

  // ─── Sample order ─────────────────────────────────────────────────────────
  const firstBook = await prisma.book.findFirst();
  if (firstBook) {
    await prisma.order.create({
      data: {
        userId: user1.id,
        status: "DELIVERED",
        total: firstBook.price,
        address: "456 Reader Ave, Book Town, BT 98765",
        phone: "+1 (555) 987-6543",
        items: {
          create: [{ bookId: firstBook.id, quantity: 1, price: firstBook.price }],
        },
      },
    });
    console.log("✓ Created sample order");
  }

  // ─── Sample contact message ───────────────────────────────────────────────
  await prisma.contactMessage.create({
    data: {
      userId: user1.id,
      name: user1.name,
      email: user1.email,
      subject: "Question about book availability",
      message: "Hi, I was wondering if you will be getting more copies of Clean Code? I'd love to purchase it. Thanks!",
    },
  });

  console.log("✓ Created sample contact message");
  console.log("\n✅ Seed complete!");
  console.log("\n📧 Login credentials:");
  console.log("   Admin: admin@bookstore.com / admin123");
  console.log("   User:  user@bookstore.com / user123");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
