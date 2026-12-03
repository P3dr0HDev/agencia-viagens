// Logo do TravelManager: rota pontilhada saindo da origem (ponto branco)
// até o destino (marcador amarelo). O mesmo desenho é o favicon (public/favicon.svg).
export const LogoMarca = ({ tamanho = 40 }) => {
  return (
    <svg className="logo-marca" width={tamanho} height={tamanho} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect width="48" height="48" rx="12" fill="#13243A" />
      <path
        d="M12 35 C 14 20, 22 13, 34 14"
        fill="none"
        stroke="#F4B63F"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="0.1 6.2"
      />
      <circle cx="12" cy="35" r="3.6" fill="#FFFFFF" />
      <circle cx="35" cy="14" r="6" fill="#F4B63F" />
      <circle cx="35" cy="14" r="2.2" fill="#13243A" />
    </svg>
  )
}

// Marca completa: símbolo + nome
const Logo = ({ tamanho = 40, className = '' }) => {
  return (
    <span className={'logo ' + className}>
      <LogoMarca tamanho={tamanho} />
      <span className="logo-nome">TravelManager</span>
    </span>
  )
}

export default Logo
