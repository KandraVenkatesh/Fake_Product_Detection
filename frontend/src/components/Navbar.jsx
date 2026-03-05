import { Link } from "react-router-dom";

function Navbar() {
  return (
    <div className="w-full flex justify-center gap-10 py-4 bg-black/40 backdrop-blur-lg shadow-lg text-white">
      <Link className="hover:text-green-400 transition" to="/">
        Scanner
      </Link>
      <Link className="hover:text-green-400 transition" to="/admin">
        Admin
      </Link>
    </div>
  );
}

export default Navbar;