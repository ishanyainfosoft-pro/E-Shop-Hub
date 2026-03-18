import { useState } from "react";
import { StoreLayout } from "@/components/layout/store-layout";
import { ProductCard } from "@/components/product-card";
import { useListProducts, useListCategories, useListBrands } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

interface SidebarFiltersProps {
  categories: { id: number; name: string; slug: string }[] | undefined;
  brands: { id: number; name: string; slug: string }[] | undefined;
  selectedCategory: string;
  selectedBrand: string;
  hasFilters: boolean;
  onCategoryChange: (slug: string, checked: boolean) => void;
  onBrandChange: (slug: string, checked: boolean) => void;
  onClearFilters: () => void;
}

function SidebarFilters({
  categories,
  brands,
  selectedCategory,
  selectedBrand,
  hasFilters,
  onCategoryChange,
  onBrandChange,
  onClearFilters,
}: SidebarFiltersProps) {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-lg">Filters</h3>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="h-8 text-xs text-muted-foreground">
            Clear all
          </Button>
        )}
      </div>

      <div className="space-y-4">
        <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Categories</h4>
        <div className="space-y-3">
          {categories?.map((cat) => (
            <div key={cat.id} className="flex items-center space-x-3">
              <Checkbox
                id={`cat-${cat.id}`}
                checked={selectedCategory === cat.slug}
                onCheckedChange={(checked) => onCategoryChange(cat.slug, !!checked)}
              />
              <Label htmlFor={`cat-${cat.id}`} className="text-sm font-medium leading-none cursor-pointer">
                {cat.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h4 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Brands</h4>
        <div className="space-y-3">
          {brands?.map((brand) => (
            <div key={brand.id} className="flex items-center space-x-3">
              <Checkbox
                id={`brand-${brand.id}`}
                checked={selectedBrand === brand.slug}
                onCheckedChange={(checked) => onBrandChange(brand.slug, !!checked)}
              />
              <Label htmlFor={`brand-${brand.id}`} className="text-sm font-medium leading-none cursor-pointer">
                {brand.name}
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const searchParams = new URLSearchParams(window.location.search);

  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get("category") || "");
  const [selectedBrand, setSelectedBrand] = useState<string>(searchParams.get("brand") || "");

  const { data: productsData, isLoading } = useListProducts({
    search: searchTerm || undefined,
    category: selectedCategory || undefined,
    brand: selectedBrand || undefined,
    limit: 40,
  });

  const { data: categories } = useListCategories();
  const { data: brands } = useListBrands();

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedBrand("");
  };

  const hasFilters = !!(searchTerm || selectedCategory || selectedBrand);

  const handleCategoryChange = (slug: string, checked: boolean) => {
    setSelectedCategory(checked ? slug : "");
  };

  const handleBrandChange = (slug: string, checked: boolean) => {
    setSelectedBrand(checked ? slug : "");
  };

  return (
    <StoreLayout>
      <div className="bg-slate-50 border-b border-border py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">Shop Industrial Tools</h1>

          <div className="flex flex-col sm:flex-row gap-4 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search tools, part numbers..."
                className="pl-10 h-12 text-base bg-white shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <Sheet>
              <SheetTrigger asChild>
                <Button className="h-12 md:hidden" variant="outline">
                  <SlidersHorizontal className="mr-2 h-5 w-5" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[350px] overflow-y-auto">
                <SheetHeader className="mb-6">
                  <SheetTitle className="font-display">Refine Results</SheetTitle>
                </SheetHeader>
                <SidebarFilters
                  categories={categories}
                  brands={brands}
                  selectedCategory={selectedCategory}
                  selectedBrand={selectedBrand}
                  hasFilters={hasFilters}
                  onCategoryChange={handleCategoryChange}
                  onBrandChange={handleBrandChange}
                  onClearFilters={clearFilters}
                />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <aside className="hidden md:block w-64 flex-shrink-0 sticky top-24 h-[calc(100vh-120px)] overflow-y-auto pr-4 pb-10">
            <SidebarFilters
              categories={categories}
              brands={brands}
              selectedCategory={selectedCategory}
              selectedBrand={selectedBrand}
              hasFilters={hasFilters}
              onCategoryChange={handleCategoryChange}
              onBrandChange={handleBrandChange}
              onClearFilters={clearFilters}
            />
          </aside>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-muted-foreground font-medium">
                {isLoading ? "Loading products..." : `Showing ${productsData?.total || 0} products`}
              </p>
              {hasFilters && (
                <Button variant="outline" size="sm" onClick={clearFilters} className="text-xs">
                  <X className="h-3 w-3 mr-1" /> Clear filters
                </Button>
              )}
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-80 bg-slate-100 animate-pulse rounded-xl" />
                ))}
              </div>
            ) : productsData?.products.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-dashed border-border">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold mb-2">No products found</h3>
                <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms.</p>
                <Button onClick={clearFilters}>Clear All Filters</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {productsData?.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
