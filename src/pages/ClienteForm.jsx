import { useContext, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Campo from '../components/Campo'
import CampoSelect from '../components/CampoSelect'
import Carregando from '../components/Carregando'
import { MensagemContext } from '../context/MensagemContext'
import { CLIENTE_VAZIO, UFS, validarCliente } from '../interfaces/cliente'
import { temErros } from '../interfaces/validacao'
import { buscarCep } from '../services/api/viacep'
import { atualizarItem, buscarItem, criarItem, listarItens } from '../services/storage'
import { formatarCep, formatarTelefone, somenteDigitos } from '../services/formatos'

// O mesmo formulário serve para incluir (/clientes/novo) e alterar (/clientes/:id/editar)
const ClienteForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { mostrarMensagem } = useContext(MensagemContext)

  // Na alteração, os campos começam com os dados salvos
  const existente = id ? buscarItem('clientes', id) : null
  const inicial = existente || CLIENTE_VAZIO

  const [nome, setNome] = useState(inicial.nome)
  const [email, setEmail] = useState(inicial.email)
  const [telefone, setTelefone] = useState(inicial.telefone)
  const [cep, setCep] = useState(inicial.cep)
  const [logradouro, setLogradouro] = useState(inicial.logradouro)
  const [numero, setNumero] = useState(inicial.numero)
  const [complemento, setComplemento] = useState(inicial.complemento)
  const [bairro, setBairro] = useState(inicial.bairro)
  const [cidade, setCidade] = useState(inicial.cidade)
  const [uf, setUf] = useState(inicial.uf)
  const [erros, setErros] = useState({})

  // Estados da consulta ao ViaCEP
  const [carregandoCep, setCarregandoCep] = useState(false)
  const [erroCep, setErroCep] = useState('')
  const [avisoCep, setAvisoCep] = useState('')

  if (id && !existente) {
    return (
      <section>
        <h1>Cliente não encontrado</h1>
        <Link to="/clientes">Voltar para a lista</Link>
      </section>
    )
  }

  // ViaCEP: preenche o endereço a partir do CEP
  const consultarCep = async (valor) => {
    setErroCep('')
    setAvisoCep('')
    // Uma nova consulta substitui o erro antigo do CEP vindo do "Cadastrar"
    setErros((atual) => ({ ...atual, cep: undefined }))

    const numeros = somenteDigitos(valor)
    if (numeros.length !== 8) {
      setErroCep('O CEP precisa ter 8 dígitos.')
      return
    }

    setCarregandoCep(true)
    try {
      const endereco = await buscarCep(numeros)
      setLogradouro(endereco.logradouro)
      setBairro(endereco.bairro)
      setCidade(endereco.cidade)
      setUf(endereco.uf)
      setAvisoCep('Endereço preenchido pelo ViaCEP. Informe o número.')
    } catch (error) {
      console.log(error)
      if (error.message === 'CEP não encontrado.') {
        setErroCep(error.message)
      } else {
        setErroCep('Não foi possível consultar o CEP agora. Preencha o endereço manualmente.')
      }
    }
    setCarregandoCep(false)
  }

  // Ao completar 8 dígitos, consulta o CEP automaticamente
  const handleCepChange = (event) => {
    const valor = formatarCep(event.target.value)
    setCep(valor)
    if (somenteDigitos(valor).length === 8) {
      consultarCep(valor)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const cliente = {
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      telefone,
      cep,
      logradouro,
      numero,
      complemento,
      bairro,
      cidade,
      uf,
    }

    // Os outros clientes (para não repetir e-mail)
    const outros = listarItens('clientes').filter((c) => c.id !== id)
    const novosErros = validarCliente(cliente, outros)
    setErros(novosErros)
    if (temErros(novosErros)) return

    if (existente) {
      atualizarItem('clientes', id, cliente)
      mostrarMensagem('Cliente "' + cliente.nome + '" atualizado.')
    } else {
      criarItem('clientes', cliente)
      mostrarMensagem('Cliente "' + cliente.nome + '" cadastrado.')
    }
    navigate('/clientes')
  }

  return (
    <section>
      <h1>{existente ? 'Editar cliente' : 'Novo cliente'}</h1>

      <form className="formulario" onSubmit={handleSubmit} noValidate>
        <fieldset>
          <legend>Dados pessoais</legend>
          <Campo label="Nome" name="nome" value={nome} onChange={(e) => setNome(e.target.value)} erro={erros.nome} />
          <div className="grade">
            <Campo
              label="E-mail"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              erro={erros.email}
            />
            <Campo
              label="Telefone"
              name="telefone"
              type="tel"
              placeholder="(48) 99999-9999"
              value={telefone}
              onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
              erro={erros.telefone}
            />
          </div>
        </fieldset>

        <fieldset>
          <legend>Endereço</legend>
          <div className="linha-busca">
            <Campo
              label="CEP"
              name="cep"
              placeholder="00000-000"
              value={cep}
              onChange={handleCepChange}
              erro={erroCep || erros.cep}
              ajuda="O endereço é preenchido automaticamente pelo ViaCEP."
            />
            <button type="button" className="secundario" onClick={() => consultarCep(cep)} disabled={carregandoCep}>
              Buscar CEP
            </button>
            {carregandoCep && <Carregando texto="Consultando CEP..." />}
          </div>
          <Alerta tipo="sucesso" texto={avisoCep} />

          <div className="grade">
            <Campo
              label="Logradouro"
              name="logradouro"
              value={logradouro}
              onChange={(e) => setLogradouro(e.target.value)}
              erro={erros.logradouro}
            />
            <Campo label="Número" name="numero" value={numero} onChange={(e) => setNumero(e.target.value)} erro={erros.numero} />
            <Campo label="Complemento" name="complemento" value={complemento} onChange={(e) => setComplemento(e.target.value)} />
            <Campo label="Bairro" name="bairro" value={bairro} onChange={(e) => setBairro(e.target.value)} erro={erros.bairro} />
            <Campo label="Cidade" name="cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} erro={erros.cidade} />
            <CampoSelect label="UF" name="uf" value={uf} onChange={(e) => setUf(e.target.value)} erro={erros.uf}>
              <option value="">Selecione</option>
              {UFS.map((sigla) => (
                <option key={sigla} value={sigla}>
                  {sigla}
                </option>
              ))}
            </CampoSelect>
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

export default ClienteForm
