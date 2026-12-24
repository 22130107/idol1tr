const colors = [
  ['#ffc4e1', '#393541', '#f1e8ea'],
  ['#07b6a3', '#ffa75d', '#fff2d9'],
  ['#ade693', '#f8f6eb', '#c3ada5'],
  ['#baf1ff', '#ff9f54', '#904233'],
  ['#fca8d6', '#44444f', '#ffffff'],
  ['#ffd494', '#fff8ec', '#7f7172'],
  ['#ffcfde', '#ffb84e', '#fff2c9'],
  ['#d6f16b', '#ae7665', '#624948'],
  ['#8b84db', '#ffcae2', '#fff8fb'],
  ['#ffdbed', '#fffefa', '#939098'],
];

export default function CatCard({ index }: { index: number }) {
  const [paper, fur, spot] = colors[index];
  const sleepy = index === 9 || index === 3;
  const shades = index === 0 || index === 6;

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 214" aria-hidden="true">
      <rect width="160" height="214" fill={paper} />
      <g stroke="#302531" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5">
        <path d="M12 52q8 0 9-12 1 12 10 12-9 0-10 11-1-11-9-11ZM114 21q7 0 7-8 1 8 8 8-7 1-8 8 0-7-7-8Z" fill="#fff9a5" strokeWidth="1.4" />
        <g transform={index % 2 ? 'translate(160 0) scale(-1 1)' : undefined}>
          <path d="M50 210Q5 205 19 151Q24 136 32 145T34 165Q30 192 60 187" fill={fur} />
          <path d="M44 218Q30 184 59 128H114Q151 169 134 221Z" fill={fur} />
          <ellipse cx="99" cy="184" rx="31" ry="35" fill="#fff9ef" stroke="none" />
          <g transform={`rotate(${(index % 4) * 6 - 9} 85 95)`}>
            <path d="M32 75 31 22Q33 16 71 50Q90 45 106 51L139 24Q144 22 142 80Q161 110 132 134C110 153 53 147 34 129Q13 107 32 75Z" fill={fur} />
            <path d="M38 61 37 32 60 53ZM116 54 137 34 135 67Z" fill="#f58b9e" stroke="none" />
            <path d="M91 51Q125 44 140 83Q143 107 118 102Q92 100 94 79L78 57Z" fill={spot} stroke="none" />
            <path d="M68 51 70 62M78 50 80 65M88 50 90 60" fill="none" stroke="#302531" opacity=".45" strokeWidth="4" />
            <ellipse cx="92" cy="118" rx="31" ry="22" fill="#fffaf0" stroke="none" />
            {[64, 116].map(x => (
              <g key={x} transform={`translate(${x} 90)`}>
                {sleepy ? <path d="M-10 0Q0 10 10 0" fill="none" strokeWidth="4" /> : <>
                  <ellipse rx="11" ry="13" fill="#fff" />
                  <ellipse cx="3" rx="7.5" ry="10.5" fill="#272332" />
                  <circle cx="6" cy="-5" r="3" fill="white" stroke="none" />
                </>}
                <ellipse cy="16" rx="8" ry="4" fill="#fa909f" stroke="none" />
                {(shades || index === 8) && <rect x="-20" y="-15" width="41" height="29" rx="10" fill={shades ? '#22212a' : 'none'} strokeWidth="4.5" />}
              </g>
            ))}
            {(shades || index === 8) && <path d="M84 86h12" strokeWidth="4" />}
            <path d="M87 107Q92 104 97 107L92 112Z" fill="#f38195" />
            <path d="M82 117q4 5 10-5 4 10 11 4M44 109 13 104M43 116l-26 5m118-12 21-5m-21 12 21 5" fill="none" />
          </g>
          {index % 3 === 0 ? <>
            <path d="M93 165C119 152 119 192 91 185M52 157h44v34Q75 203 55 191Z" fill="#fff" />
            <path d="M67 171q2-8 8-2 7-6 8 2l-8 10Z" fill="#e95376" stroke="none" />
            <path d="M45 171c-7 26 20 16 20 7s-12-11-20-7Z" fill={fur} />
          </> : <>
            <path d="M40 145Q83 169 122 142L128 156Q83 185 37 158Z" fill="#e95267" />
            <circle cx="88" cy="172" r="10" fill="#ffdc54" />
            <path d="M85 174h6" />
          </>}
          <path d="M0 201H160V220H0Z" fill="#785944" />
          <path d="M22 200 7 167H64L79 200Z" fill="#96929d" />
          <circle cx="43" cy="183" r="4" fill="#fff" />
          <path d="M111 180Q116 201 98 200H87Q77 186 98 185" fill={fur} />
        </g>
      </g>
    </svg>
  );
}
