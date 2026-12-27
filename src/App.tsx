import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowRight, Check, Coffee, Minus, Plus, Search, ShoppingBag, X } from 'lucide-react'
import { catalog, dollars, itemFor, keyOf, cost, sizes, milks, options, picture, readCart, storageKey } from './catalog'
import type { Product, Line } from './catalog'

type BrowseProps = { choose: (product: Product) => void }
const groups = ['All', ...new Set(catalog.map(product => product.group))]

function Products({ items, choose }: BrowseProps & { items: Product[] }) {
  return <div className="products">{items.map(item =>
    <article key={item.id}>
      <button className="product" onClick={() => choose(item)} aria-label={'Choose ' + item.name}>
        <span className="photo"><img src={picture(item.id)} alt="" width="540" height="400" /></span>
        <span className="product-title">{item.name}<Plus size={20} /></span>
        <span className="price">{dollars(item.price)}</span>
      </button>
      <p>{item.description}</p>
    </article>
  )}</div>
}

function Home({ choose }: BrowseProps) {
  return <>
    <section className="hero">
      <div>
        <h1>The Brew Barn</h1>
        <p>Artisanal coffee &amp; community</p>
        <div className="actions">
          <Link className="button" to="/menu">Explore Menu <ArrowRight size={18}/></Link>
          <Link className="button light" to="/rewards">Explore Rewards</Link>
        </div>
      </div>
    </section>
    <section className="wrap">
      <div className="heading">
        <div><small>Seasonal specials</small><h2>Winter warmers</h2></div>
        <Link className="text-link" to="/menu">Full menu <ArrowRight size={17}/></Link>
      </div>
      <Products choose={choose} items={catalog.slice(0,3)} />
    </section>
  </>
}

function Menu({ choose }: BrowseProps) {
  const [group, setGroup] = useState('All')
  const [search, setSearch] = useState('')
  const items = catalog.filter(p => (group === 'All' || group === p.group) &&
    (p.name + ' ' + p.description).toLowerCase().includes(search.trim().toLowerCase()))
  return <section className="wrap">
    <div className="heading">
      <h1>Our Menu</h1>
      <label className="search">
        <Search size={19}/><input type="search" aria-label="Search menu" placeholder="Search the menu"
          value={search} onChange={e => setSearch(e.target.value)} />
      </label>
    </div>
    <div className="groups" role="group" aria-label="Categories">
      {groups.map(g => <button key={g} aria-pressed={g === group} onClick={() => setGroup(g)}>{g}</button>)}
    </div>
    <p className="results" role="status">{items.length === 1 ? '1 item' : items.length + ' items'}</p>
    {items.length ? <Products items={items} choose={choose}/> :
      <div className="empty">
        <h2>No matches</h2>
        <p>Try a different ingredient or clear the filters.</p>
        <button className="button" onClick={() => { setSearch(''); setGroup('All') }}>Show all items</button>
      </div>}
  </section>
}

function Picker({ item, remaining, add, close }: {
  item: Product; remaining: (line: Line) => number; add: (line: Line) => void; close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [line, setLine] = useState({ id: item.id, size: 0, milk: 0, qty: 1 })
  useEffect(() => { dialog.current?.showModal() }, [])
  // Do not wait for the queued native close event. A quick reopen can
  // otherwise race the previous close and dismiss the new selection.
  function dismiss() {
    dialog.current?.close()
    close()
  }
  const allowed = remaining(line)
  return <dialog ref={dialog} aria-labelledby="drink" onCancel={event => { event.preventDefault(); dismiss() }}
    onClick={e => { if (e.target === dialog.current) dismiss() }}>
    <div className="picker">
      <button className="close" aria-label="Close" onClick={dismiss}><X/></button>
      <img src={picture(item.id)} alt=""/>
      <div className="pick-body">
        <h2 id="drink">{item.name}</h2>
        <p>{item.description}</p>
        {item.group !== 'Bakery' && <fieldset>
          <legend>Size</legend>
          {sizes.map((size,i) => <button key={size} aria-pressed={line.size === i}
            onClick={() => setLine({ ...line, size: i })}>{size}{i ? ' +$1' : ''}</button>)}
        </fieldset>}
        {item.milk && <fieldset>
          <legend>Milk <span>Oat or almond +$0.60</span></legend>
          {milks.map((milk,i) => <button key={milk} aria-pressed={line.milk === i}
            onClick={() => setLine({ ...line, milk: i })}>{milk}</button>)}
        </fieldset>}
        <button className="button add" disabled={!allowed}
          onClick={() => { add(line); dismiss() }}>
          {allowed ? 'Add to cart · ' + dollars(cost(line)) : 'Cart limit reached'}
        </button>
      </div>
    </div>
  </dialog>
}

function Cart({ cart, update }: { cart: Line[]; update: (line: Line, qty: number) => void }) {
  const total = cart.reduce((sum,row) => sum + cost(row)*row.qty, 0)
  return <section className="wrap compact">
    <h1>Your cart</h1>
    {!cart.length ? <div className="empty">
      <ShoppingBag size={36}/><h2>Your cart is empty</h2>
      <Link to="/menu" className="button">Explore Menu <ArrowRight size={18}/></Link>
    </div> : <>
      <ul>{cart.map(row => {
        const item = itemFor(row)
        const name = [item.name, options(row)].join(' ').trim()
        return <li key={keyOf(row)}>
          <img src={picture(item.id)} alt=""/>
          <div className="line">
            <h2>{item.name}</h2><p>{options(row)}</p>
            <div className="stepper">
              <button aria-label={'Decrease ' + name} disabled={row.qty === 1} onClick={() => update(row,row.qty-1)}><Minus size={16}/></button>
              {row.qty}
              <button aria-label={'Increase ' + name} disabled={row.qty === 99} onClick={() => update(row,row.qty+1)}><Plus size={16}/></button>
              <button className="remove" aria-label={'Remove ' + name} onClick={() => update(row,0)}>Remove</button>
            </div>
          </div>
          <b>{dollars(cost(row)*row.qty)}</b>
        </li>
      })}</ul>
      <div className="total" aria-live="polite">Subtotal <b>{dollars(total)}</b></div>
      <p>This is a demo cart. No orders or payments are processed.</p>
      <div className="actions">
        <Link to="/menu" className="button">Back to menu</Link>
        <Link to="/rewards" className="text-link">Try rewards <ArrowRight size={17}/></Link>
      </div>
    </>}
  </section>
}

function Rewards() {
  const [stamps, setStamps] = useState(0)
  return <section className="wrap compact">
    <small>Rewards preview</small>
    <h1>The coffee club</h1>
    <p>Collect six stamps for a free drink. Try the sample card here without creating an account.</p>
    <div className="stamps">
      <h2>The Brew Barn</h2>
      <div aria-hidden="true">{Array.from({length:6}, (_,i) =>
        <span key={i} className={i < stamps ? 'filled' : ''}><Coffee/></span>)}</div>
      <p role="status">{stamps === 6 ? 'Free drink unlocked in the demo!' : stamps + ' of 6 stamps'}</p>
      <button className="button light" onClick={() => setStamps((stamps+1)%7)}>
        {stamps === 6 ? 'Reset sample card' : 'Add a sample stamp'}
      </button>
    </div>
    <Link to="/menu" className="text-link">Explore Menu <ArrowRight size={17}/></Link>
  </section>
}

function Store() {
  const { pathname } = useLocation()
  const [cart, setCart] = useState<Line[]>(readCart)
  const [product, choose] = useState<Product | null>(null)
  const [saved, setSaved] = useState(true)
  const [notice, setNotice] = useState('')
  const count = cart.reduce((sum, row) => sum + row.qty, 0)
  const matching = (line: Line) => cart.find(row => keyOf(row) === keyOf(line))
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [cart])
  useEffect(() => {
    choose(null)
    setNotice('')
    window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
    const title = document.querySelector('h1')?.textContent
    document.title = pathname === '/' ? 'The Brew Barn · Coffee & community' : title + ' · The Brew Barn'
  }, [pathname])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''),4500)
    return () => clearTimeout(timer)
  }, [notice, cart])
  function update(line: Line, qty: number) {
    setCart(current => current.map(row => keyOf(row) === keyOf(line) ? {...row,qty} : row)
      .filter(row => row.qty > 0))
  }
  function add(line: Line) {
    const previous = matching(line)
    if (previous) update(line, previous.qty + 1)
    else setCart(current => [...current,line])
    setNotice(itemFor(line).name + ' added')
  }
  return <>
    <a className="skip" href="#content">Skip to content</a>
    <header>
      <Link to="/" className="brand" aria-label="The Brew Barn home">
        <Coffee size={26}/><span>The Brew Barn</span>
      </Link>
      <nav aria-label="Store">
        <NavLink to="/menu">Menu</NavLink>
        <NavLink to="/rewards">Rewards</NavLink>
        <NavLink to="/cart" className="bag" aria-label={'Cart, ' + count + ' items'}>
          <ShoppingBag size={19}/><span>Cart</span> {count}
        </NavLink>
      </nav>
    </header>
    {!saved && <p className="warning" role="status">Storage is unavailable. Your cart will reset on reload.</p>}
    <main id="content" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home choose={choose}/>}/>
        <Route path="/menu" element={<Menu choose={choose}/>}/>
        <Route path="/cart" element={<Cart cart={cart} update={update}/>}/>
        <Route path="/rewards" element={<Rewards/>}/>
        {['/auth','/profile','/onboarding'].map(path =>
          <Route key={path} path={path} element={<Navigate to="/rewards" replace/>}/>)}
        <Route path="*" element={<section className="wrap compact">
          <h1>Page not found</h1><Link to="/menu" className="button">Explore Menu</Link>
        </section>}/>
      </Routes>
    </main>
    <footer><b>The Brew Barn</b> BPA storefront demo · No live orders</footer>
    {product && <Picker item={product} remaining={row => 99 - (matching(row)?.qty ?? 0)}
      add={add} close={() => choose(null)}/>}
    <div role="status">
      {notice && <div className="toast"><Check size={18}/>{notice}<Link to="/cart">View cart</Link></div>}
    </div>
  </>
}

export default function App() {
  return <BrowserRouter><Store/></BrowserRouter>
}
