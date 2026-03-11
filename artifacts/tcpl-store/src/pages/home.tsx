import { Link } from "wouter";
import { ArrowRight, ShieldCheck, Wrench, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoreLayout } from "@/components/layout/store-layout";
import { ProductCard } from "@/components/product-card";
import { useListProducts, useListCategories } from "@workspace/api-client-react";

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
            <Button size="lg" className="h-12 px-8 text-base">
              Contact Sales Team
            </Button>
          </div>
        </div>
      </section>
    </StoreLayout>
  );
}
