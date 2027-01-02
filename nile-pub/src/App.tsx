export default function App() {
  return (
    <div className="flex flex-col justify-center items-center px-6 bg-white h-dvh max-h-dvh">
      <div className="flex flex-col justify-end size-full bg-blue-100 my-6">
        <label className="font-serif font-bold tracking-normal text-orange-950 text-center text-7xl sm:text-9xl">nile.pub</label>
      </div>

      <div className="flex flex-col justify-start size-full bg-orange-100">
        <label className="font-sans font-normal tracking-wide text-blue-950 text-center text-base sm:text-3xl">The Web3 Version Of Amazon</label>
      </div>

      <a href="mailto:hi@nile.pub" className="link link-hover font-mono font-normal text-blue-950 text-xs mt-1.5 mb-0.5">
        hi@nile.pub
      </a>
    </div>
  );
}
