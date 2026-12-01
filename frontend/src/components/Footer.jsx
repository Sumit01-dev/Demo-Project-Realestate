import { Link } from "react-router-dom";
import { Building2, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-navy-900 text-slate-300 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="h-10 w-10 rounded-xl bg-teal-500 text-white flex items-center justify-center">
                <Building2 className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-white">
                Estate<span className="text-teal-400">Pro</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Modern Real Estate Management & Lead Generation Platform built for
              property dealers, builders, and advisory firms across Faridabad &
              Delhi NCR.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Explore Properties
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/properties?listing_type=BUY" className="hover:text-teal-400 transition">
                  Buy Residential Homes
                </Link>
              </li>
              <li>
                <Link to="/properties?listing_type=RENT" className="hover:text-teal-400 transition">
                  Properties for Rent
                </Link>
              </li>
              <li>
                <Link to="/properties?category=COMMERCIAL" className="hover:text-teal-400 transition">
                  Commercial & Offices
                </Link>
              </li>
              <li>
                <Link to="/properties?property_type=VILLA" className="hover:text-teal-400 transition">
                  Luxury Villas & Plots
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              NCR Markets
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/properties?city=Faridabad" className="hover:text-teal-400 transition">
                  Sector 15 & 21C, Faridabad
                </Link>
              </li>
              <li>
                <Link to="/properties?sector_locality=Greater+Faridabad" className="hover:text-teal-400 transition">
                  Greater Faridabad (Neharpar)
                </Link>
              </li>
              <li>
                <Link to="/properties?sector_locality=Surajkund" className="hover:text-teal-400 transition">
                  Surajkund & Greenfields
                </Link>
              </li>
              <li>
                <Link to="/properties?city=Gurugram" className="hover:text-teal-400 transition">
                  Gurugram & Noida NCR
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Contact Advisory
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                <span>SCO 42, Sector 15 Market, Faridabad, Haryana 121007</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-teal-400 shrink-0" />
                <span>+91 98110 04500</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-teal-400 shrink-0" />
                <span>hello@estatepro.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} EstatePro Advisory CRM •{" "}
            <span className="text-slate-200 font-semibold">
              Built by Sumit Shrivastav
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/about" className="hover:text-white transition">About Us</Link>
            <Link to="/contact" className="hover:text-white transition">Book a Demo</Link>
            <Link to="/login" className="hover:text-white transition">Buyer Login</Link>
            <Link to="/agent/login" className="hover:text-white transition">Agent Portal</Link>
            <Link to="/admin/login" className="hover:text-white transition">Admin CRM</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
