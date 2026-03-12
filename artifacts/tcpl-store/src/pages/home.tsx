import { Link } from "wouter";
import { ArrowRight, ShieldCheck, Wrench, Zap, MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreLayout } from "@/components/layout/store-layout";
import { ProductCard } from "@/components/product-card";
import { useListProducts, useListCategories } from "@workspace/api-client-react";

const PHONE_1 = "9022288628";
const PHONE_2 = "9881087551";
const EMAIL = "toolscounty@gmail.com";
const ADDRESS = "Flat No 4, Susheela Apartment, Uttam Thorat Path, Prabhat Road, Lane No 14, Pune";
const HOURS = "Mon – Sat: 9:00 AM to 6:00 PM";
const WHATSAPP = `https://wa.me/91${PHONE_1}`;

export default function Home() {
  const { data: productsData, isLoading: isLoadingProducts } = useListProducts({ limit: 8 });
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  return (
    <StoreLayout>
      {/* Hero Section */}
      <section className="relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-industrial.png`}
            alt="Industrial Tools" 
            className="w-full h-full object-cover opacity-40 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent" />
        </div>
        
        <div className="container mx-auto px-4 py-24 md:py-32 relative z-10 flex items-center">
          <div className="max-w-2xl text-white">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary-foreground border border-primary/30 mb-6 text-sm font-semibold backdrop-blur-sm">
              <Wrench className="w-4 h-4" /> Professional Grade Equipment
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-extrabold mb-6 leading-tight tracking-tight">
              Build With <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-red-400">Precision.</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-8 max-w-xl leading-relaxed">
              Let's Go Tools brings you the highest quality industrial tools and equipment. Built for durability, engineered for excellence.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products">
                <Button size="lg" className="h-14 px-8 text-lg font-bold shadow-lg shadow-primary/20">
                  Shop Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/products?category=power-tools">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-bold border-slate-600 text-white hover:bg-white/10 hover:text-white backdrop-blur-sm bg-transparent">
                  View Power Tools
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-border bg-card">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-border">
            <div className="flex flex-col items-center px-4 py-4 md:py-0">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-foreground">Premium Quality</h3>
              <p className="text-muted-foreground text-sm">Industrial grade materials built to withstand heavy usage.</p>
            </div>
            <div className="flex flex-col items-center px-4 py-4 md:py-0">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-foreground">Fast Dispatch</h3>
              <p className="text-muted-foreground text-sm">Orders processed and shipped within 24 hours.</p>
            </div>
            <div className="flex flex-col items-center px-4 py-4 md:py-0">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-4">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-foreground">Expert Support</h3>
              <p className="text-muted-foreground text-sm">Technical guidance available from our tool specialists.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl font-display font-bold text-foreground">Shop by Category</h2>
            <Link href="/products" className="text-primary font-semibold hover:underline hidden sm:block">
              View All Categories
            </Link>
          </div>
          
          {isLoadingCategories ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {categories?.slice(0, 4).map((category) => (
                <Link key={category.id} href={`/products?category=${category.slug}`}>
                  <div className="group relative bg-white p-6 rounded-xl border border-border shadow-sm hover:shadow-md hover:border-primary/50 transition-all text-center h-full flex flex-col items-center justify-center min-h-[160px] overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-slate-100 z-0 group-hover:from-primary/5 group-hover:to-transparent transition-colors" />
                    <h3 className="font-display font-bold text-lg text-foreground relative z-10 group-hover:text-primary transition-colors">
                      {category.name}
                    </h3>
                    <div className="mt-2 text-sm text-muted-foreground font-medium flex items-center opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all relative z-10">
                      Explore <ArrowRight className="ml-1 w-3 h-3" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-display font-bold text-foreground mb-2">Featured Tools</h2>
              <p className="text-muted-foreground">Top rated industrial equipment for your next project.</p>
            </div>
            <Link href="/products">
              <Button variant="outline" className="font-semibold">
                View All Tools
              </Button>
            </Link>
          </div>
          
          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-80 bg-slate-100 animate-pulse rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {productsData?.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* CTA Banner */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={`${import.meta.env.BASE_URL}images/tools-banner.png`}
            alt="Pattern"
            className="w-full h-full object-cover opacity-90"
          />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl bg-slate-900/80 backdrop-blur-md p-8 md:p-12 rounded-2xl border border-slate-700 shadow-2xl">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">Bulk Orders & B2B Solutions</h2>
            <p className="text-slate-300 text-lg mb-8">
              Need to outfit an entire workshop or factory? We offer special pricing and dedicated support for bulk orders and business accounts.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={`tel:${PHONE_1}`}>
                <Button size="lg" className="h-12 px-8 text-base">
                  <Phone className="w-4 h-4 mr-2" /> Call: {PHONE_1}
                </Button>
              </a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="h-12 px-8 text-base border-green-400 text-green-300 hover:bg-green-500/20 hover:text-green-200 bg-transparent">
                  <MessageCircle className="w-4 h-4 mr-2" /> WhatsApp
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Location Section */}
      <section className="py-16 md:py-24 bg-slate-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-foreground mb-3">Find Us</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Visit our store or get in touch — we're always happy to help you find the right tool.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Map */}
            <div className="rounded-2xl overflow-hidden border border-border shadow-md h-72 lg:h-full min-h-[300px]">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d7538.036505205511!2d74.6932524!3d19.1506783!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bdcba2e9fd0fecb%3A0xc1631e97f80a8e73!2sTools%20County%20Pvt%20Ltd.!5e0!3m2!1sen!2sin!4v1671792657441!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Store Location"
              />
            </div>

            {/* Contact info cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl p-6 border border-border shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground mb-1">Address</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{ADDRESS}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 border border-border shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground mb-1">Phone</h4>
                  <a href={`tel:${PHONE_1}`} className="block text-sm text-muted-foreground hover:text-primary transition-colors">{PHONE_1}</a>
                  <a href={`tel:${PHONE_2}`} className="block text-sm text-muted-foreground hover:text-primary transition-colors">{PHONE_2}</a>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 border border-border shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground mb-1">Email</h4>
                  <a href={`mailto:${EMAIL}`} className="text-sm text-muted-foreground hover:text-primary transition-colors break-all">{EMAIL}</a>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 border border-border shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground mb-1">Business Hours</h4>
                  <p className="text-sm text-muted-foreground">{HOURS}</p>
                  <p className="text-xs text-muted-foreground/70 mt-0.5">Sunday: Closed</p>
                </div>
              </div>

              <div className="sm:col-span-2 bg-green-50 rounded-xl p-6 border border-green-200 flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-foreground mb-1">Quick Response on WhatsApp</h4>
                  <p className="text-sm text-muted-foreground">Send us a message — typically reply within 1 hour.</p>
                </div>
                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Chat Now
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
