import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import Carregando from '../components/Carregando'
import { CLIENTE_VAZIO, UFS, validarCliente } from '../interfaces/cliente'
import { useCep } from '../services/hooks/useCep'
import { useColecao } from '../services/hooks/useColecao'
import { formatarCep, formatarTelefone, somenteDigitos } from '../services/formatos'

// Mesmo formulário para incluir (/clientes/novo) e alterar (/clientes/:id/editar).
export default function ClienteForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { itens: clientes, buscarPorId, criar, atualizar } = useColecao('clientes')
  const existente = id ? buscarPorId(id) : null

  const [form, setForm] = useState(() => ({ ...CLIENTE_VAZIO, ...existente }))
  const [erros, setErros] = useState({})
  const [avisoCep, setAvisoCep] = useState('')
  const cep = useCep()
  const formRef = useRef(null)
  const numeroRef = useRef(null)

  if (id && !existente) {
    return (
      <section>
        <h1>Cliente não encontrado</h1>
        <Link to="/clientes">Voltar para a lista</Link>
      </section>
    )
  }

  function alterar(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
    setErros((atual) => ({ ...atual, [campo]: undefined }))
  }

  function handleChange(event) {
    const { name, value } = event.target
    if (name === 'telefone') return alterar(name, formatarTelefone(value))
    alterar(name, value)
  }

  // ViaCEP: consulta automática ao completar 8 dígitos (ou pelo botão).
  async function consultarCep(valor) {
    setAvisoCep('')
    const endereco = await cep.consultar(valor)
    if (!endereco) return
    setForm((atual) => ({
      ...atual,
      cep: endereco.cep,
      logradouro: endereco.logradouro || atual.logradouro,
      bairro: endereco.bairro || atual.bairro,
      cidade: endereco.cidade,
      uf: endereco.uf,
    }))
    setErros((atual) => ({ ...atual, cep: undefined, logradouro: undefined, bairro: undefined, cidade: undefined, uf: undefined }))
    setAvisoCep(
      endereco.logradouro
        ? 'Endereço preenchido pelo ViaCEP. Informe o número.'
        : 'CEP geral da cidade: preencha logradouro e bairro.',
    )
    numeroRef.current?.focus()
  }

  function handleCepChange(event) {
    const valor = formatarCep(event.target.value)
    alterar('cep', valor)
    setAvisoCep('')
    cep.limparErro()
    if (somenteDigitos(valor).length === 8) consultarCep(valor)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const outros = clientes.filter((c) => c.id !== id)
    const novosErros = validarCliente(form, outros)
    setErros(novosErros)

    if (Object.keys(novosErros).length) {
      // Leva o foco ao primeiro campo com erro (acessibilidade).
      setTimeout(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0)
      return
    }

    const dados = {
      ...form,
      nome: form.nome.trim(),
      email: form.email.trim().toLowerCase(),
    }
    if (existente) {
      atualizar(id, dados)
      navigate('/clientes', { state: { mensagem: `Cliente "${dados.nome}" atualizado.` } })
    } else {
      criar(dados)
      navigate('/clientes', { state: { mensagem: `Cliente "${dados.nome}" cadastrado.` } })
    }
  }

  return (
    <section>
      <h1>{existente ? 'Editar cliente' : 'Novo cliente'}</h1>

      <form ref={formRef} className="formulario" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>Dados pessoais</legend>
          <Campo label="Nome" name="nome" required autoComplete="name" value={form.nome} onChange={handleChange} erro={erros.nome} />
          <div className="grade">
            <Campo label="E-mail" name="email" type="email" required autoComplete="email" value={form.email} onChange={handleChange} erro={erros.email} />
            <Campo
              label="Telefone"
              name="telefone"
              type="tel"
              required
              autoComplete="tel"
              inputMode="numeric"
              placeholder="(48) 99999-9999"
              value={form.telefone}
              onChange={handleChange}
              erro={erros.telefone}
            />
          </div>
        </fieldset>

        <fieldset>
          <legend>Endereço</legend>
          <div className="linha-cep">
            <Campo
              label="CEP"
              name="cep"
              required
              autoComplete="postal-code"
              inputMode="numeric"
              placeholder="00000-000"
              value={form.cep}
              onChange={handleCepChange}
              erro={erros.cep || cep.erro}
              ajuda="O endereço é preenchido automaticamente pelo ViaCEP."
            />
            <button type="button" className="secundario" onClick={() => consultarCep(form.cep)} disabled={cep.carregando}>
              Buscar CEP
            </button>
            {cep.carregando && <Carregando texto="Consultando CEP..." />}
          </div>
          {avisoCep && <Alerta tipo="sucesso">{avisoCep}</Alerta>}

          <div className="grade">
            <Campo label="Logradouro" name="logradouro" required value={form.logradouro} onChange={handleChange} erro={erros.logradouro} />
            <Campo label="Número" name="numero" required ref={numeroRef} value={form.numero} onChange={handleChange} erro={erros.numero} />
            <Campo label="Complemento" name="complemento" value={form.complemento} onChange={handleChange} />
            <Campo label="Bairro" name="bairro" required value={form.bairro} onChange={handleChange} erro={erros.bairro} />
            <Campo label="Cidade" name="cidade" required value={form.cidade} onChange={handleChange} erro={erros.cidade} />
            <Campo label="UF" name="uf" como="select" required value={form.uf} onChange={handleChange} erro={erros.uf}>
              <option value="">Selecione</option>
              {UFS.map((sigla) => (
                <option key={sigla} value={sigla}>
                  {sigla}
                </option>
              ))}
            </Campo>
          </div>
        </fieldset>

        <div className="acoes">
          <Link className="botao secundario" to="/clientes">
            Cancelar
          </Link>
          <button type="submit">{existente ? 'Salvar alterações' : 'Cadastrar cliente'}</button>
        </div>
      </form>
    </section>
  )
}
