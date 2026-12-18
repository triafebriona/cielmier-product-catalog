import { useState, useEffect, useRef } from 'react'

const WA_NUMBER = '6285812578963'
const KURS_USD_IDR = 18425
const ITEMS_PER_PAGE = 12

const CATEGORY_LABELS = {
  'mens-shirts': 'Mens Shirt',
  'mens-shoes': 'Mens Shoes',
  'mens-watches': 'Mens Watches',
  'womens-dresses': 'Women Dresses',
  'womens-shoes': 'Women Shoes',
  'womens-bags': 'Womens Bags',
  'womens-jewellery': 'Womens Jewellery',
  'womens-watches': 'Womens Watches',
  'tops': 'Tops',
  'sunglasses': 'Sunglasses',
  'beauty': 'Cosmetics',
  'skin-care': 'Skin Care',
  'fragrances': 'Perfume'
}

const CATEGORIES = Object.keys(CATEGORY_LABELS)

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All' },
  ...CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }))
]

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' }
]

function CustomSelect({ label, value, options, onChange, alignRight = false }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const selected = options.find((opt) => opt.value === value)

  return (
    <div ref={containerRef} className="relative w-full sm:w-auto">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full sm:w-auto px-3.5 py-2 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2.5 transition cursor-pointer ${
          open
            ? 'border-[#1C1E21] bg-[#F5F6F7]'
            : 'border-[#D8DCE0] bg-white hover:bg-[#F5F6F7]'
        }`}
      >
        <span className="truncate text-[#1C1E21]">
          {label && <span className="text-[#6E737B] mr-1">{label}:</span>}
          <span className="font-medium">{selected?.label}</span>
        </span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className={`w-3.5 h-3.5 text-[#6E737B] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#1C1E21]' : ''
          }`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          className={`absolute z-20 mt-2 min-w-[200px] w-full sm:w-56 rounded-xl bg-white border border-[#D8DCE0] shadow-lg py-1.5 max-h-64 overflow-y-auto ${
            alignRight ? 'right-0 sm:left-0 sm:right-auto' : 'left-0'
          }`}
        >
          {options.map((opt) => {
            const isActive = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value)
                  setOpen(false)
                }}
                className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition cursor-pointer ${
                  isActive
                    ? 'bg-[#E6E8EB] text-[#1C1E21] font-medium'
                    : 'text-[#6E737B] hover:bg-[#F5F6F7] hover:text-[#1C1E21]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isActive && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-3.5 h-3.5 text-[#1C1E21] shrink-0"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

const formatIDR = (usd) =>
  `Rp ${Math.round(usd * KURS_USD_IDR).toLocaleString('id-ID')}`

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)

  const initialParams = new URLSearchParams(window.location.search)
  const [search, setSearch] = useState(initialParams.get('q') || '')
  const [category, setCategory] = useState(initialParams.get('cat') || 'all')

  const [sortBy, setSortBy] = useState('featured')
  const [showFilters, setShowFilters] = useState(false)
  const [onlyInStock, setOnlyInStock] = useState(false)
  const [onlySale, setOnlySale] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [activeImage, setActiveImage] = useState('')

  const searchInputRef = useRef(null)

  const getData = () => {
    setLoading(true)
    setError(null)
    fetch('https://dummyjson.com/products?limit=0')
      .then((res) => {
        if (!res.ok) throw new Error('Failed Loading Product Data')
        return res.json()
      })
      .then((data) => {
        const filtered = data.products.filter((p) =>
          CATEGORIES.includes(p.category)
        )
        setProducts(filtered)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    getData()
  }, [])

  useEffect(() => {
    const params = new URLSearchParams()
    if (search) params.set('q', search)
    if (category !== 'all') params.set('cat', category)
    const query = params.toString()
    const newUrl = query ? `?${query}` : window.location.pathname
    window.history.replaceState(null, '', newUrl)
  }, [search, category])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProduct(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    setPage(1)
  }, [search, category, sortBy, onlyInStock, onlySale])

  const filtered = products
    .filter((p) => {
      const matchName = p.title.toLowerCase().includes(search.toLowerCase())
      const matchCategory = category === 'all' || p.category === category
      const matchStock = !onlyInStock || p.stock > 0
      const matchSale = !onlySale || p.discountPercentage >= 10
      return matchName && matchCategory && matchStock && matchSale
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      if (sortBy === 'name-asc') return a.title.localeCompare(b.title)
      return 0
    })

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const start = (page - 1) * ITEMS_PER_PAGE
  const pageItems = filtered.slice(start, start + ITEMS_PER_PAGE)

  const handlePageChange = (newPage) => {
    setPage(newPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetAllFilters = () => {
    setSearch('')
    setCategory('all')
    setSortBy('featured')
    setOnlyInStock(false)
    setOnlySale(false)
  }

  const openModal = (product) => {
    setSelectedProduct(product)
    setActiveImage(product.images?.[0] || product.thumbnail)
  }

  const chatWA = (product) => {
    const message =
      `Hello CIEL & MER, I would like to order this product:\n\n` +
      `Name: ${product.title}\n` +
      `Price: ${formatIDR(product.price)}\n` +
      `Category: ${CATEGORY_LABELS[product.category] || product.category}\n` +
      `Quantity: 1\n\n` +
      `Can it be delivered?`
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`
  }

  const activeFilterCount =
    (category !== 'all' ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (onlySale ? 1 : 0)

  if (loading)
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center px-6">
        <div className="w-full max-w-xs rounded-2xl border border-[#D8DCE0] overflow-hidden text-center">
          <div className="bg-[#F5F6F7] px-6 py-8 flex flex-col items-center gap-3">
            <span className="text-[#1C1E21] font-semibold tracking-[0.2em] text-xs">
              CIEL &amp; MER
            </span>
          </div>
          <div className="bg-[#E6E8EB] px-6 py-4 flex items-center justify-center gap-2.5">
            <span className="w-3.5 h-3.5 border-2 border-[#D8DCE0] border-t-[#1C1E21] rounded-full animate-spin" />
            <p className="text-[#6E737B] text-xs font-medium">
              Loading Products...
            </p>
          </div>
        </div>
      </div>
    )

  if (error)
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex items-center justify-center px-6">
        <div className="w-full max-w-sm rounded-2xl border border-[#D8DCE0] overflow-hidden text-center">
          <div className="bg-[#F5F6F7] px-6 py-8 flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#E6E8EB] border border-[#D8DCE0] flex items-center justify-center text-[#1C1E21] font-semibold text-sm mb-1">
              !
            </div>
            <p className="text-[#1C1E21] font-medium text-sm">
              Unable to Load Products
            </p>
            <p className="text-[#6E737B] text-xs leading-relaxed">{error}</p>
          </div>
          <div className="bg-[#E6E8EB] p-4">
            <button
              onClick={getData}
              className="w-full py-2.5 px-4 bg-[#1C1E21] text-white rounded-lg text-xs font-medium hover:opacity-90 transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1C1E21] flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-[#FFFFFF]/90 backdrop-blur border-b border-[#E6E8EB]">
        <nav className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={resetAllFilters}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <span className="font-semibold tracking-[0.2em] text-sm">
              CIEL &amp; MER
            </span>
          </button>

          <div className="hidden sm:flex items-center gap-8 text-sm">
            <button
              onClick={() => {
                setOnlySale(false)
                setCategory('all')
              }}
              className={`transition cursor-pointer ${
                !onlySale && category === 'all'
                  ? 'text-[#1C1E21] font-medium'
                  : 'text-[#6E737B] hover:text-[#1C1E21]'
              }`}
            >
              Catalog
            </button>
            <button
              onClick={() => setOnlySale((prev) => !prev)}
              className={`transition cursor-pointer ${
                onlySale
                  ? 'text-[#1C1E21] font-medium'
                  : 'text-[#6E737B] hover:text-[#1C1E21]'
              }`}
            >
              On Sale
            </button>
          </div>

          <button
            onClick={() => searchInputRef.current?.focus()}
            aria-label="Focus search"
            className="p-2 rounded-full text-[#1C1E21] hover:bg-[#F5F6F7] transition cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="w-4 h-4"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
        </nav>
      </header>

      <main className="flex-1 px-6 py-8 max-w-7xl mx-auto w-full">
        {/* Breadcrumb + Header */}
        <p className="text-[#6E737B] text-xs mb-2">
          Catalog /{' '}
          <span className="text-[#1C1E21]">
            {category === 'all' ? 'All Products' : CATEGORY_LABELS[category]}
          </span>
        </p>

        <div className="flex items-baseline justify-between mb-6">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {onlySale
              ? 'Sale Selection'
              : category === 'all'
              ? 'All Products'
              : CATEGORY_LABELS[category]}
          </h1>
          {!loading && (
            <span className="text-xs text-[#6E737B]">
              {filtered.length} items
            </span>
          )}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 w-full sm:w-auto">
            <CustomSelect
              label="Category"
              value={category}
              options={CATEGORY_OPTIONS}
              onChange={setCategory}
            />
            <CustomSelect
              label="Sort"
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={setSortBy}
              alignRight
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-60">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search Product..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-3.5 pr-8 py-2 rounded-xl border border-[#D8DCE0] bg-white text-[#1C1E21] text-xs sm:text-sm placeholder:text-[#6E737B] focus:outline-none focus:border-[#1C1E21]"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E737B] hover:text-[#1C1E21] text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer ${
                showFilters || activeFilterCount > 0
                  ? 'border-[#1C1E21] bg-[#E6E8EB] text-[#1C1E21]'
                  : 'border-[#D8DCE0] bg-white text-[#1C1E21] hover:bg-[#F5F6F7]'
              }`}
            >
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#1C1E21] text-white text-[10px] flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Filter Panel */}
        {showFilters && (
          <div className="mb-6 p-4 rounded-xl bg-[#F5F6F7] border border-[#E6E8EB] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="accent-[#1C1E21] w-4 h-4 rounded cursor-pointer"
                />
                <span>In Stock Only</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlySale}
                  onChange={(e) => setOnlySale(e.target.checked)}
                  className="accent-[#1C1E21] w-4 h-4 rounded cursor-pointer"
                />
                <span>Discounted Items (10%+)</span>
              </label>
            </div>

            <button
              onClick={resetAllFilters}
              className="text-xs text-[#6E737B] hover:text-[#1C1E21] underline underline-offset-4 cursor-pointer"
            >
              Reset All
            </button>
          </div>
        )}

        {/* Loading Skeleton Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl overflow-hidden border border-[#E6E8EB] animate-pulse"
              >
                <div className="bg-[#F5F6F7] h-56" />
                <div className="bg-[#E6E8EB] p-4 space-y-2.5">
                  <div className="h-3 w-1/3 bg-[#D8DCE0] rounded" />
                  <div className="h-4 w-3/4 bg-[#D8DCE0] rounded" />
                  <div className="h-4 w-1/2 bg-[#D8DCE0] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-[#D8DCE0] rounded-xl">
            <p className="text-[#1C1E21] text-sm font-medium mb-1">
              No Products Found
            </p>
            <p className="text-[#6E737B] text-xs mb-4">
              Try Adjusting Your Search or Filter Criteria.
            </p>
            <button
              onClick={resetAllFilters}
              className="px-4 py-2 rounded-lg bg-[#E6E8EB] text-[#1C1E21] text-xs font-medium hover:bg-[#D8DCE0] transition cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {pageItems.map((p) => {
              const hasDiscount = p.discountPercentage >= 10
              const originalPrice = hasDiscount
                ? p.price / (1 - p.discountPercentage / 100)
                : null

              return (
                <div
                  key={p.id}
                  onClick={() => openModal(p)}
                  className="group rounded-xl overflow-hidden border border-[#E6E8EB] flex flex-col cursor-pointer hover:border-[#C5CAD0] transition-colors"
                >
                  {/* Top Image Box */}
                  <div className="relative bg-[#F5F6F7] flex items-center justify-center p-6 h-56 overflow-hidden">
                    {hasDiscount && (
                      <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-white border border-[#D8DCE0] text-[#1C1E21] text-[11px] font-medium">
                        -{Math.round(p.discountPercentage)}%
                      </span>
                    )}
                    {p.stock === 0 && (
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#1C1E21] text-white text-[10px]">
                        Sold Out
                      </span>
                    )}
                    <img
                      src={p.thumbnail}
                      alt={p.title}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Bottom Pastel Gray Strip */}
                  <div className="bg-[#E6E8EB] p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[#6E737B] text-[11px] uppercase tracking-wider mb-1">
                        {CATEGORY_LABELS[p.category] || p.category}
                      </p>
                      <h3 className="text-[#1C1E21] text-sm font-medium line-clamp-1 mb-2">
                        {p.title}
                      </h3>
                    </div>

                    <div className="flex items-end justify-between gap-2 pt-1">
                      <div>
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-[#1C1E21] font-semibold text-sm">
                            {formatIDR(p.price)}
                          </span>
                          {originalPrice && (
                            <span className="text-[#6E737B] text-xs line-through">
                              {formatIDR(originalPrice)}
                            </span>
                          )}
                        </div>
                        <p className="text-[#6E737B] text-[11px] mt-0.5">
                          {p.stock > 0 ? `Stock: ${p.stock}` : 'Out of stock'}
                        </p>
                      </div>

                      <a
                        href={chatWA(p)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title="Order via WhatsApp"
                        className="w-8 h-8 shrink-0 rounded-full bg-white border border-[#D8DCE0] text-[#1C1E21] hover:bg-[#1C1E21] hover:text-white hover:border-[#1C1E21] flex items-center justify-center transition-colors"
                      >
                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 mt-10">
            <button
              onClick={() => handlePageChange(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-[#D8DCE0] text-[#1C1E21] text-sm disabled:opacity-40 hover:bg-[#F5F6F7] cursor-pointer disabled:cursor-default"
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => handlePageChange(n)}
                className={`px-3 py-1.5 rounded-lg text-sm transition cursor-pointer ${
                  page === n
                    ? 'bg-[#E6E8EB] text-[#1C1E21] font-medium'
                    : 'text-[#6E737B] hover:bg-[#F5F6F7]'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg border border-[#D8DCE0] text-[#1C1E21] text-sm disabled:opacity-40 hover:bg-[#F5F6F7] cursor-pointer disabled:cursor-default"
            >
              ›
            </button>
          </div>
        )}
      </main>

      {/* Product Quick-View Modal */}
      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 z-50 bg-[#1C1E21]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#D8DCE0] grid grid-cols-1 sm:grid-cols-2 shadow-xl"
          >
            {/* Left Gallery */}
            <div className="bg-[#F5F6F7] p-6 flex flex-col items-center justify-between gap-4">
              <div className="h-44 sm:h-60 w-full flex items-center justify-center">
                <img
                  src={activeImage}
                  alt={selectedProduct.title}
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              {selectedProduct.images?.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto max-w-full">
                  {selectedProduct.images.slice(0, 4).map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`w-12 h-12 rounded-lg bg-white p-1 border cursor-pointer shrink-0 ${
                        activeImage === img
                          ? 'border-[#1C1E21]'
                          : 'border-[#D8DCE0] opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Info */}
            <div className="p-6 flex flex-col justify-between bg-[#FFFFFF]">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[11px] uppercase tracking-wider text-[#6E737B]">
                    {CATEGORY_LABELS[selectedProduct.category]}
                    {selectedProduct.brand ? ` · ${selectedProduct.brand}` : ''}
                  </span>
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="text-[#6E737B] hover:text-[#1C1E21] text-sm cursor-pointer"
                  >
                    ✕
                  </button>
                </div>

                <h2 className="text-lg font-semibold text-[#1C1E21] mb-2">
                  {selectedProduct.title}
                </h2>

                <div className="flex items-center gap-3 mb-4">
                  <span className="text-lg font-semibold text-[#1C1E21]">
                    {formatIDR(selectedProduct.price)}
                  </span>
                  <span className="text-xs text-[#6E737B]">
                    ★ {selectedProduct.rating?.toFixed(1)}
                  </span>
                </div>

                <p className="text-xs text-[#6E737B] leading-relaxed mb-4">
                  {selectedProduct.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E6E8EB] space-y-3">
                <p className="text-xs text-[#6E737B]">
                  Availability:{' '}
                  <span className="text-[#1C1E21] font-medium">
                    {selectedProduct.stock > 0
                      ? `${selectedProduct.stock} Units in Stock`
                      : 'Out of Stock'}
                  </span>
                </p>

                <a
                  href={chatWA(selectedProduct)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#1C1E21] text-white text-sm font-medium flex items-center justify-center gap-2 hover:opacity-90 transition"
                >
                  Order via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#E6E8EB] px-6 py-10 mt-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-semibold tracking-[0.2em] text-xs mb-2">
              CIEL &amp; MER
            </p>
            <p className="text-[#6E737B] text-xs leading-relaxed">
              Minimalist fashion, accessories, and beauty for modern living.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold mb-2">Customer Service</p>
            <p className="text-[#6E737B] text-xs">Shipping &amp; Delivery</p>
            <p className="text-[#6E737B] text-xs">Returns &amp; Warranty</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold mb-2">Contact Us</p>
            <p className="text-[#6E737B] text-xs">cielmer@gmail.com</p>
            <p className="text-[#6E737B] text-xs">+62 858-1257-8963</p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold mb-2">Follow Us</p>
            <p className="text-[#6E737B] text-xs">Instagram · X · TikTok</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App