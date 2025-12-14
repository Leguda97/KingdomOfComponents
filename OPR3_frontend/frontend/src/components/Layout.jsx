import NavBar from "./NavBar.jsx";

export default function Layout({ title, children, showNav = true }) {
    return (
        <>
            {showNav && <NavBar />}

            <main className="container py-4">
                {title && <h2 className="mb-3">{title}</h2>}
                {children}
            </main>
        </>
    );
}
