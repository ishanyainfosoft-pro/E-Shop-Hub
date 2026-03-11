import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, Package, MapPin, Truck, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetCart } from "@workspace/api-client-react";
import { getSessionId } from "@/lib/session";
import logo from "@assets/logo_1773268556423.jpg";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function StoreLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { data: cart } = useGetCart({ sessionId: getSessionId() }, { query: { staleTime: 1000 } });

  const itemCount = cart?.itemCount || 0;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Shop Tools" },
    { href: "/track", label: "Track Order" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top utility bar */}
      <div className="bg-secondary text-secondary-foreground py-2 px-4 text-xs font-medium flex justify-between items-center hidden md:flex">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> India-wide Shipping</span>
          <span className="flex items-center gap-1.5"><Package className="w-3.5 h-3.5" /> Industrial Quality</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/admin" className="hover:text-primary transition-colors">Admin Portal</Link>
          <a href="tel:+919999999999" className="hover:text-primary transition-colors">Support: +91 999 999 9999</a>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
              <img src={logo} alt="TCPL Logo" className="h-10 w-auto object-contain rounded" />
            </Link>

            <nav className="hidden md:flex items-center gap-1 ml-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-2 text-sm font-semibold rounded-md transition-colors",
                    location === link.href 
                      ? "bg-primary/10 text-primary" 
                      : "text-foreground hover:bg-muted"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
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
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-[104px] z-40 bg-background border-t p-4 flex flex-col gap-2">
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
          <Link
            href="/admin"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center justify-between px-4 py-3 mt-4 rounded-md text-sm font-semibold border border-dashed border-primary/50 text-primary"
          >
            Admin Portal
            <ChevronRight className="h-4 w-4 opacity-50" />
          </Link>
        </div>
      )}

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-slate-900 text-slate-300 py-12 mt-auto">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <img src={logo} alt="TCPL Logo" className="h-12 w-auto bg-white p-1 object-contain rounded mb-4" />
            <p className="text-sm">Let's Go Tools. Premium industrial equipment and tools for professionals.</p>
          </div>
          <div>
            <h4 className="font-display text-white text-lg font-bold mb-4">Shop</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/products" className="hover:text-primary transition-colors">All Products</Link></li>
              <li><Link href="/products?category=hand-tools" className="hover:text-primary transition-colors">Hand Tools</Link></li>
              <li><Link href="/products?category=power-tools" className="hover:text-primary transition-colors">Power Tools</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-white text-lg font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/track" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Returns Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-white text-lg font-bold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-primary" />
                <span>123 Industrial Area, Phase 1, New Delhi</span>
              </li>
              <li className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-primary" />
                <span>sales@tcpltools.com</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-8 pt-8 border-t border-slate-800 text-sm text-center">
          &copy; {new Date().getFullYear()} TCPL Tools. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
