import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, Package, MapPin, Truck, ChevronRight, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import logo from "@assets/logo_1773268556423.jpg";
import { useState } from "react";
import { cn } from "@/lib/utils";

const PHONE_1 = "9022288628";
const PHONE_2 = "9881087551";
const EMAIL = "toolscounty@gmail.com";
const ADDRESS = "Flat No 4, Susheela Apartment, Uttam Thorat Path, Prabhat Road, Lane No 14, Pune";
const HOURS = "Mon – Sat: 9:00 AM to 6:00 PM";
const WHATSAPP = `https://wa.me/91${PHONE_1}`;

const categories = [
  { label: "Cutting Tools", slug: "cutting-tools" },
  { label: "Hand Tools", slug: "hand-tools" },
  { label: "Measuring Tools", slug: "measuring-tools" },
  { label: "Power Tools", slug: "power-tools" },
  { label: "Fasteners", slug: "fasteners" },
  { label: "Abrasives", slug: "abrasives" },
];

export function StoreLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showCategories, setShowCategories] = useState(false);
  const { data: cart } = useGetCart({ sessionId: getSessionId() }, { query: { staleTime: 1000 } });

  const itemCount = cart?.itemCount || 0;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Products" },
    { href: "/track", label: "Track Order" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">

      {/* Top info bar */}
      <div className="bg-slate-800 text-slate-200 text-xs hidden md:block">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
              {ADDRESS}
            </span>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-primary" /> {HOURS}
            </span>
            <Link href="/admin" className="hover:text-primary transition-colors font-medium">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Contact bar */}
      <div className="bg-primary text-primary-foreground hidden md:block">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-6 text-sm font-medium">
            <a href={`tel:${PHONE_1}`} className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
              <Phone className="w-4 h-4" /> {PHONE_1}
            </a>
            <a href={`tel:${PHONE_2}`} className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
              <Phone className="w-4 h-4" /> {PHONE_2}
            </a>
            <a href={`mailto:${EMAIL}`} className="flex items-center gap-1.5 hover:opacity-80 transition-opacity">
              <Mail className="w-4 h-4" /> {EMAIL}
            </a>
          </div>
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-full text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Us
          </a>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity shrink-0">
            <img src={logo} alt="TCPL Logo" className="h-11 w-auto object-contain rounded" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 flex-1 mx-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap",
                  location === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-muted"
                )}
              >
                {link.label}
              </Link>
            ))}

            {/* Categories dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setShowCategories(true)}
              onMouseLeave={() => setShowCategories(false)}
            >
              <button
                className="px-4 py-2 text-sm font-semibold rounded-md transition-colors text-foreground hover:bg-muted flex items-center gap-1 whitespace-nowrap"
              >
                Categories <ChevronRight className="w-3.5 h-3.5 rotate-90" />
              </button>
              {showCategories && (
                <div className="absolute top-full left-0 mt-1 bg-background border rounded-lg shadow-lg py-1 min-w-[200px] z-50">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/products?category=${cat.slug}`}
                      className="block px-4 py-2.5 text-sm hover:bg-muted hover:text-primary transition-colors font-medium"
                    >
                      {cat.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`tel:${PHONE_1}`}
              className="hidden lg:flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-primary transition-colors"
            >
              <Phone className="w-4 h-4 text-primary" /> {PHONE_1}
            </a>

            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative h-10 w-10">
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
                <span className="sr-only">Cart</span>
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Category bar */}
        <div className="hidden md:block border-t bg-slate-50">
          <div className="container mx-auto px-4 flex items-center gap-1 py-1.5 overflow-x-auto scrollbar-hide">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className={cn(
                  "px-3 py-1 text-xs font-semibold rounded-full whitespace-nowrap transition-colors",
                  location.includes(cat.slug)
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 z-40 bg-background border-t p-4 flex flex-col gap-2 overflow-y-auto">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={cn(
                "flex items-center justify-between px-4 py-3 rounded-md text-sm font-semibold",
                location === link.href ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
              )}
            >
              {link.label}
              <ChevronRight className="h-4 w-4 opacity-50" />
            </Link>
          ))}
          <p className="text-xs font-semibold text-muted-foreground mt-4 mb-1 px-1">Categories</p>
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-4 py-2.5 rounded-md text-sm font-medium bg-muted/50 text-foreground"
            >
              {cat.label}
              <ChevronRight className="h-4 w-4 opacity-50" />
            </Link>
          ))}
          <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20 space-y-2">
            <a href={`tel:${PHONE_1}`} className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Phone className="w-4 h-4" /> {PHONE_1}
            </a>
            <a href={`tel:${PHONE_2}`} className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Phone className="w-4 h-4" /> {PHONE_2}
            </a>
            <a href={`mailto:${EMAIL}`} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mail className="w-4 h-4" /> {EMAIL}
            </a>
          </div>
          <Link
            href="/admin"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center justify-between px-4 py-3 mt-2 rounded-md text-sm font-semibold border border-dashed border-primary/50 text-primary"
          >
            Admin Portal <ChevronRight className="h-4 w-4 opacity-50" />
          </Link>
        </div>
      )}

      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 pt-14 pb-6 mt-auto">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">

          {/* Brand */}
          <div>
            <img src={logo} alt="TCPL Logo" className="h-14 w-auto bg-white p-2 object-contain rounded mb-4" />
            <p className="text-sm leading-relaxed text-slate-400">
              Your trusted partner for premium industrial tools, cutting instruments, fasteners, abrasives, and precision measuring equipment.
            </p>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
            </a>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-white text-base font-bold mb-4 uppercase tracking-wide">Shop</h4>
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/products?category=${cat.slug}`} className="hover:text-primary transition-colors">
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white text-base font-bold mb-4 uppercase tracking-wide">Support</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/track" className="hover:text-primary transition-colors">Track Your Order</Link></li>
              <li><Link href="/products" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><a href={`mailto:${EMAIL}`} className="hover:text-primary transition-colors">Email Support</a></li>
              <li><a href={`tel:${PHONE_1}`} className="hover:text-primary transition-colors">Call Us</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white text-base font-bold mb-4 uppercase tracking-wide">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <span className="text-slate-400 leading-relaxed">{ADDRESS}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <a href={`tel:${PHONE_1}`} className="hover:text-primary transition-colors">{PHONE_1}</a>
                  <a href={`tel:${PHONE_2}`} className="hover:text-primary transition-colors">{PHONE_2}</a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <a href={`mailto:${EMAIL}`} className="hover:text-primary transition-colors text-slate-400">{EMAIL}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-primary shrink-0" />
                <span className="text-slate-400">{HOURS}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Google Map embed */}
        <div className="container mx-auto px-4 mb-8">
          <div className="rounded-xl overflow-hidden border border-slate-700 h-48">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7538.036505205511!2d74.6932524!3d19.1506783!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bdcba2e9fd0fecb%3A0xc1631e97f80a8e73!2sTools%20County%20Pvt%20Ltd.!5e0!3m2!1sen!2sin!4v1671792657441!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="TCPL Store Location"
            />
          </div>
        </div>

        <div className="container mx-auto px-4 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>&copy; {new Date().getFullYear()} TCPL Tools. All rights reserved.</span>
          <span className="flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5 text-primary" /> India-wide Shipping Available
          </span>
        </div>
      </footer>

      {/* Floating WhatsApp button */}
      <a
        href={WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all"
        title="Chat on WhatsApp"
      >
        <MessageCircle className="w-7 h-7" />
      </a>
    </div>
  );
}
