import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[46rem] px-4 py-20 sm:px-6">
      <p className="font-mono text-text-2">Status 404</p>
      <h1 className="mt-3 text-[2.6rem]">There is no page at this address</h1>
      <p className="mt-4 mb-7 max-w-[54ch] text-lg text-text-2">The server is fine, and it answered. It just does not have this page. If you typed the address, check the spelling.</p>
      <Link href="/course/" className="btn btn-go">Go to the course map</Link>
    </div>
  );
}
