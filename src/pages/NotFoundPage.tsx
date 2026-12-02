import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export default function NotFoundPage() {
  return <section className="not-found on-dark"><div className="container"><p className="label label--dark"><span className="diamond" />404 · A little off the menu</p><h1 className="h-display">This table<br /><em>is not set.</em></h1><p>The page you are looking for has moved or never existed.</p><Link to="/" className="btn btn--cream">Return Home<ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" /></Link></div></section>;
}
