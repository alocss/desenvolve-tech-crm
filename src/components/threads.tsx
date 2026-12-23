export function Threads() {
  return <svg className="threads" aria-hidden="true" viewBox="0 0 800 540" preserveAspectRatio="xMidYMid slice" fill="none">
    {Array.from({length: 48}, (_, i) =>
      <path key={i} stroke="currentColor" strokeWidth=".85" opacity={.18 + i / 120}
        d={`M-40 ${360+i*4} C280 ${560-i*10} 380 ${-130+i*16} 850 ${170+i*3}`}/>
    )}
  </svg>;
}
