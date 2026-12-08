import { useState } from "react"
import { useEffect } from "react";
import { FaSearch } from "react-icons/fa"
import { WishlistCard } from "../components/WishlistCard"
import { Book, WishlistProp } from "../types"

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

function obtainIdOwner(): string {
    let id = localStorage.getItem('ownerId')
    if (!id) {
        id = crypto.randomUUID()
        localStorage.setItem('ownerId', id)
    }
    return id
}

const OWNER = obtainIdOwner()

export function Wishlist() {
    const [search, setSearch] = useState("");
    const [data, setData] = useState<Book[]>([]);
    const [bookSelect, setBookSelect] = useState<Book | null>(null);
    const [listButton, setListButton] = useState(false);
    const [lists, setLists] = useState<WishlistProp[]>([]);
    const [listCreate, setListCreate] = useState(false);
    const [listName, setListName] = useState("");
    const [shlistChoose, setShlistChoose] = useState<WishlistProp | null>(null)
    const [shlistDelete, setShlistDelete] = useState<WishlistProp | null>(null)
    const [dialog, setDialog] = useState(false)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)

    async function nactiKnihy(id: number) {
        const res = await fetch(`${API_URL}/wishlists/${id}/books?owner=${OWNER}`)
        const knihy = await res.json()
        return knihy
    }

    useEffect(() => {
        async function nacti() {
            try {
                const res = await fetch(`${API_URL}/wishlists?owner=${OWNER}`)
                if (!res.ok) {
                    setError('Your wishlists could not be loaded.')
                    return
                }
                const data = await res.json()
                const hotove = await Promise.all(
                    data.map(async (p: { id: number; name: string }) => {
                        const knihy = await nactiKnihy(p.id)
                        return { id: p.id, text: p.name, books: knihy }
                    })
                )
                setLists(hotove)
            } catch (err) {
                console.error(err)
                setError('Your wishlists could not be loaded.')
            }
            finally { setLoading(false) }
        }
        nacti()
    }, [])

    useEffect(() => {
        console.log(lists)
        console.log(shlistChoose)
    }, [lists, shlistChoose])

    useEffect(() => {
        const timer = setTimeout(() => {
            const fetchBooks = async () => {
                try {
                    const response = await fetch(`https://openlibrary.org/search.json?q=${search}&limit=5`)

                    const data = await response.json();
                    setData(data.docs)
                    console.log(data.docs)
                } catch (err) { setError("The books could not be loaded, please check your connection."); console.log(err) }
            }

            if (search.length > 3) { fetchBooks() }
            else { setData([]) }
        }, 300)

        return () => {
            clearTimeout(timer)
        }
    }, [search])

    function handleClick(book: Book) {
        setListButton(prev => !prev)
        setBookSelect(book)
    }

    function handleShowCreateList() {
        setListCreate(true)
        setListButton(false)
    }

    async function handleCreateList(e: React.SyntheticEvent) {
        e.preventDefault();
        setError('')
        if (!bookSelect) return;
        setListButton(false)
        setListCreate(false)
        try {
            const res = await fetch(`${API_URL}/wishlists`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: listName, owner: OWNER })
            })
            if (!res.ok) {
                setError('The wish list could not be created.')
                return
            }
            const created = await res.json()
            const res2 = await fetch(`${API_URL}/wishlists/${created.id}/books`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key: bookSelect.key, title: bookSelect.title, author_name: bookSelect.author_name, cover_i: bookSelect.cover_i, owner: OWNER })
            })
            if (!res2.ok) {
                setError('The book could not be added to the new list.')
            }
            let newObj = { id: created.id, text: listName, books: res2.ok ? [bookSelect] : [] };
            setLists([...lists, newObj])
            setSearch("")
            setData([])
        } catch (err) {
            console.error(err)
            setError('The wish list could not be created.')
        }
    }

    function handleListName(e: React.ChangeEvent<HTMLInputElement>) {
        setListName(e.target.value)
    }

    async function handleAddToList(e: React.SyntheticEvent) {
        e.preventDefault()
        setError('')
        if (!bookSelect) return;
        if (!shlistChoose) return;
        setListButton(false)
        try {
            const res = await fetch(`${API_URL}/wishlists/${shlistChoose.id}/books`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key: bookSelect.key, title: bookSelect.title, author_name: bookSelect.author_name, cover_i: bookSelect.cover_i, owner: OWNER })
            })
            if (!res.ok && res.status !== 409) {
                setError('The book could not be added.')
                return
            }
            setLists(lists.map((item) => item.id === shlistChoose.id ? { ...item, books: item.books.some((b) => b.key === bookSelect.key) ? item.books : [...item.books, bookSelect] } : item))
            setSearch("")
            setData([])
        } catch (err) {
            console.error(err)
            setError('The book could not be added.')
        }
    }

    function handleShlistChoose(wishlist: WishlistProp) {
        setShlistChoose(wishlist)
    }

    function handleRemoveDialog(list: WishlistProp) {
        setShlistDelete(list)
        setDialog(true)
    }

    async function handleDeleteList(id: number) {
        setError('')
        setDialog(false);
        setShlistDelete(null);
        try {
            const res = await fetch(`${API_URL}/wishlists/${id}?owner=${OWNER}`, { method: 'DELETE' })
            if (!res.ok) {
                setError('The wish list could not be deleted.')
                return
            }
            setLists(lists.filter((list) => list.id !== id));
            setShlistChoose(null);
        } catch (err) {
            console.error(err)
            setError('The wish list could not be deleted.')
        }
    }

    async function handleDeleteBook(book: Book, id: number) {
        setError('')
        try {
            const res = await fetch(`${API_URL}/wishlists/${id}/books/${encodeURIComponent(book.key)}?owner=${OWNER}`, { method: 'DELETE' })
            if (!res.ok) {
                setError('The book could not be removed.')
                return
            }
            setLists(lists.map((item) => item.id === id ? { ...item, books: item.books.filter((b) => book.key !== b.key) } : item))
        } catch (err) {
            console.error(err)
            setError('The book could not be removed.')
        }
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        setSearch(e.target.value)
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-[350px_1fr]">
            <div className="pt-5 px-2">
                <div className="relative w-full">
                    <input className="focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-xl pl-2 pr-8 w-full" type="text" value={search} onChange={handleChange} /> <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer" />
                </div>
                <ul className="divide-y divide-gray-300 bg-white rounded-xl shadow-md my-2">
                    {data.map((item) => (
                        <li className="flex gap-2 p-2" onClick={() => handleClick(item)} key={item.key}>
                            <img className="w-12 h-16 object-cover" src={`https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`}></img>
                            <div className="flex flex-col">
                                <p className="text-amber-800">{item.title}</p>
                                <p>{item.author_name ? item.author_name[0] : "Unknown author"}</p>
                            </div>
                        </li>))}
                </ul>
                {listButton && bookSelect ?
                    <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center">
                        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg p-6">
                            <p className="font-bold text-amber-800 text-center">{bookSelect.title}</p>
                            <div className="flex">
                                <button className="mr-3" onClick={() => handleShowCreateList()} >Create list</button>
                                <button className="border-l border-gray-400 pl-3 " onClick={(e) => handleAddToList(e)}>Add to list</button>
                            </div>
                            <button className="absolute top-0 right-2" onClick={() => { setListButton(false) }} >×</button>
                        </div>
                    </div>
                    : null}
                {listCreate ?
                    <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center">
                        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg p-6">
                            <input className="focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-xl px-2" type="text" value={listName} onChange={handleListName} />
                            <div className="flex justify-center mt-2">
                                <button className="mr-3" onClick={(e) => handleCreateList(e)} >Create</button>
                                <button className="border-l border-gray-400 pl-3" onClick={() => { setListButton(false); setListCreate(false) }}>Cancel</button>
                            </div>
                        </div>
                    </div>
                    : null}
                {dialog && shlistDelete ?
                    <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center">
                        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg p-6">
                            <p className="font-bold text-amber-800 text-center">Do you want to delete this wish list?</p>
                            <div className="flex justify-center mt-2">
                                <button className="mr-3" onClick={() => handleDeleteList(shlistDelete.id)}>Yes</button>
                                <button className="border-l border-gray-400 pl-3" onClick={() => { setDialog(false); setShlistDelete(null) }}>No</button>
                            </div>
                        </div>
                    </div>
                    : null}
                <section>
                    {lists.map((item) => (<div className="flex justify-between items-center bg-orange-300 rounded-xl shadow-sm px-2 mb-2 cursor-pointer" onClick={() => handleShlistChoose(item)} key={item.id}><div>{item.text} ({item.books.length})</div> <button className="font-bold" onClick={(e) => { e.stopPropagation(); handleRemoveDialog(item) }}>×</button></div>))}
                </section>
                {loading ? <p>Loading your wishlists... the server may take up to a minute to wake up.</p> : null}
                {error === "" ? null : <p>{error}</p>}
            </div>
            <div>
                {shlistChoose ? <WishlistCard books={lists.find((e) => e.id === shlistChoose.id)?.books ?? []} onDeleteBook={(book) => handleDeleteBook(book, shlistChoose.id)} /> : null}
            </div>
        </div>
    )
}

