import {Link} from "react-router";

const Navbar = () => {
    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to="/">
                    <p className="text-xl md:text-2xl font-bold text-gradient">AI Resume Studio</p>
                </Link>
                <Link to="/upload" className="primary-button w-fit">
                    Upload Resume
                </Link>
            </div>
        </nav>
    )
}
export default Navbar
