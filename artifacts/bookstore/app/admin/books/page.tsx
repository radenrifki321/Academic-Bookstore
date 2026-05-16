"use client";
/**
 * Admin Books page — list, search, create, edit, and delete books.
 */
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, Search, Loader2, X } from "lucide-react";

interface Book {
  id: number;
  title: string;
  author: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
  category: { id: number; name: string };
}

interface Category {
  id: number;
  name: string;
}

interface BookFormData {
  title: string; author: string; description: string;
  price: string; stock: string; imageUrl: string;
  isbn: string; pages: string; publisher: string;
  publishedAt: string; categoryId: string;
}

const emptyForm: BookFormData = {
  title: "", author: "", description: "", price: "", stock: "0",
  imageUrl: "", isbn: "", pages: "", publisher: "", publishedAt: "", categoryId: "",
};

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<BookFormData>(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/books").then((r) => r.json()),
      fetch("/api/admin/categories").then((r) => r.json()),
    ]).then(([booksData, catsData]) => {
      setBooks(booksData.books || []);
      setCategories(catsData.categories || []);
      setLoading(false);
    });
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (res.ok) {
      setForm((f) => ({ ...f, imageUrl: data.url }));
      toast.success("Image uploaded!");
    } else {
      toast.error(data.error || "Upload failed");
    }
    setUploadingImage(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const method = editId ? "PUT" : "POST";
    const url = editId ? `/api/admin/books/${editId}` : "/api/admin/books";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(editId ? "Book updated!" : "Book created!");
      const refreshed = await fetch("/api/admin/books").then((r) => r.json());
      setBooks(refreshed.books || []);
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
    } else {
      toast.error(data.error || "Save failed");
    }
    setSaving(false);
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/books/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Book deleted");
      setBooks((prev) => prev.filter((b) => b.id !== id));
    } else {
      toast.error("Delete failed");
    }
  }

  function startEdit(book: Book & { description?: string; isbn?: string; pages?: number | null; publisher?: string | null; publishedAt?: string | null }) {
    setForm({
      title: book.title, author: book.author,
      description: (book as Record<string, string>).description || "",
      price: String(book.price), stock: String(book.stock),
      imageUrl: book.imageUrl || "", isbn: (book as Record<string, string>).isbn || "",
      pages: String((book as Record<string, number | null>).pages || ""),
      publisher: (book as Record<string, string>).publisher || "",
      publishedAt: (book as Record<string, string>).publishedAt || "",
      categoryId: String(book.category.id),
    });
    setEditId(book.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const filtered = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Books</h1>
        <button
          onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm); }}
          className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-800 transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Book
        </button>
      </div>

      {/* Book Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">{editId ? "Edit Book" : "Add New Book"}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-700">Title *</label>
                  <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Author *</label>
                  <input required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Category *</label>
                  <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Price ($) *</label>
                  <input required type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Stock</label>
                  <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-700">Description *</label>
                  <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-700">Book Cover Image</label>
                  <div className="flex gap-2 mt-1">
                    <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="Paste image URL..." className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <label className="cursor-pointer flex items-center gap-1 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                      {uploadingImage ? <Loader2 className="h-4 w-4 animate-spin" /> : "Upload"}
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                  {form.imageUrl && (
                    <Image src={form.imageUrl} alt="Preview" width={60} height={80} className="mt-2 rounded object-cover" />
                  )}
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">ISBN</label>
                  <input value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Pages</label>
                  <input type="number" min="0" value={form.pages} onChange={(e) => setForm({ ...form, pages: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Publisher</label>
                  <input value={form.publisher} onChange={(e) => setForm({ ...form, publisher: e.target.value })} className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Published Year</label>
                  <input value={form.publishedAt} onChange={(e) => setForm({ ...form, publishedAt: e.target.value })} placeholder="e.g. 2023" className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="flex-1 bg-blue-900 text-white py-2.5 rounded-xl font-semibold hover:bg-blue-800 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
                  {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : editId ? "Update Book" : "Create Book"}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input type="text" placeholder="Search by title or author..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-blue-900" /></div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left font-medium text-gray-500 px-4 py-3">Book</th>
                <th className="text-left font-medium text-gray-500 px-4 py-3">Category</th>
                <th className="text-left font-medium text-gray-500 px-4 py-3">Price</th>
                <th className="text-left font-medium text-gray-500 px-4 py-3">Stock</th>
                <th className="text-right font-medium text-gray-500 px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((book) => (
                <tr key={book.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-8 h-12 flex-shrink-0 rounded overflow-hidden bg-gray-100">
                        {book.imageUrl ? (
                          <Image src={book.imageUrl} alt={book.title} fill className="object-cover" sizes="32px" />
                        ) : (
                          <div className="w-full h-full bg-blue-900 flex items-center justify-center text-white text-xs font-bold">{book.title[0]}</div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 truncate max-w-48">{book.title}</p>
                        <p className="text-gray-500 text-xs">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{book.category.name}</td>
                  <td className="px-4 py-3 font-medium">{formatCurrency(book.price)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${book.stock > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {book.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => startEdit(book as Book & { description?: string })} className="p-1.5 text-gray-400 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(book.id, book.title)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-10 text-gray-400">No books found</div>
          )}
        </div>
      )}
    </div>
  );
}
