import { BookOpen, Users, Star, Award } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-12">
        <BookOpen className="h-16 w-16 text-blue-900 mx-auto mb-4" />
        <h1 className="text-4xl font-bold text-gray-900 mb-4">About BookStore</h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          We are your dedicated academic book partner, committed to making quality
          education accessible to every student and lifelong learner.
        </p>
      </div>

      {/* Mission */}
      <div className="bg-blue-900 text-white rounded-2xl p-8 mb-10">
        <h2 className="text-2xl font-bold mb-3">Our Mission</h2>
        <p className="text-blue-200 leading-relaxed">
          At BookStore, we believe that access to knowledge should be simple and
          affordable. Founded in 2020, we have been connecting students and readers
          with the books they need — from university textbooks to classic literature
          and everything in between. Our payment-on-delivery model ensures that every
          purchase is risk-free.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
        {[
          { icon: BookOpen, stat: "10,000+", label: "Books Available" },
          { icon: Users, stat: "5,000+", label: "Happy Customers" },
          { icon: Star, stat: "4.8/5", label: "Average Rating" },
          { icon: Award, stat: "4 Years", label: "Of Excellence" },
        ].map(({ icon: Icon, stat, label }) => (
          <div
            key={label}
            className="bg-white border border-gray-100 rounded-xl p-5 text-center shadow-sm"
          >
            <Icon className="h-8 w-8 text-blue-900 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stat}</p>
            <p className="text-gray-500 text-sm">{label}</p>
          </div>
        ))}
      </div>

      {/* Team */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Quality First",
              desc: "We carefully curate our catalog to include only the best and most relevant books across all subjects.",
            },
            {
              title: "Student Focused",
              desc: "Our pricing and payment options are designed with students in mind — affordable, flexible, and fair.",
            },
            {
              title: "Community Driven",
              desc: "We listen to our readers and constantly expand our collection based on what the community needs.",
            },
          ].map((v) => (
            <div key={v.title} className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-2">{v.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact CTA */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-8 text-center">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Have Questions?</h2>
        <p className="text-gray-600 mb-4">
          Our team is always happy to help. Reach out to us any time.
        </p>
        <a
          href="/contact"
          className="bg-blue-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-800 transition-colors inline-block"
        >
          Contact Us
        </a>
      </div>
    </div>
  );
}
