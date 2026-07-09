import Link from "next/link";
import NavBar from "@/components/NavBar";

export default function NotFound() {
  return (
    <>
      <NavBar />
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <span className="material-icons text-mosque/30 text-8xl mb-6 block">search_off</span>
        <h2 className="text-3xl font-display font-light text-nordic mb-4">Property Not Found</h2>
        <p className="text-nordic/60 text-center max-w-md mb-8 mx-auto">
          We couldn't find the property you're looking for. It might have been removed or the link is incorrect.
        </p>
        <Link 
          href="/"
          className="bg-mosque hover:bg-primary-hover text-white px-6 py-3 rounded-lg font-medium transition-colors inline-block"
        >
          Browse Similar Properties
        </Link>
      </div>
    </>
  );
}
