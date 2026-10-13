import type { Metadata } from "next";

import { LegalPage } from "@/components/page/LegalPage";
import { PageSchema } from "@/components/seo/PageSchema";
import { createPageMetadata } from "@/lib/metadata";

const path = "/privacy-test-pull";
const description =
  "Política de Privacidade específica do aplicativo NEXACT Test Pull.";

export const metadata: Metadata = createPageMetadata({
  title: "Privacidade do NEXACT Test Pull",
  description,
  path,
});

export default function TestPullPrivacyPage() {
  return (
    <>
      <PageSchema
        description={description}
        name="Política de Privacidade — NEXACT Test Pull"
        path={path}
      />
      <LegalPage
        title="Política de Privacidade — NEXACT Test Pull"
        description="Como a versão 0.1.0-beta.1 trata dados técnicos e pessoais durante a operação offline do aplicativo."
        lastUpdated="13 de outubro de 2026"
        sections={[
          {
            title: "Escopo",
            body: "O NEXACT Test Pull apoia a preparação, execução, revisão e documentação de ensaios de arrancamento de ancoragens e aderência à tração de revestimentos. Esta política descreve o tratamento realizado pela versão 0.1.0-beta.1.",
          },
          {
            title: "Dados tratados",
            body: "Conforme o uso, o aplicativo pode registrar dados de clientes, obras, endereços, profissionais, responsabilidades técnicas, equipamentos, calibrações, resultados, observações, fotografias, documentos, metadados, localização pontual, trilhas de auditoria e informações necessárias à emissão de laudos.",
          },
          {
            title: "Finalidade e responsabilidade",
            body: "As informações são inseridas pelo usuário para documentar ensaios técnicos. O usuário deve possuir autorização e base jurídica adequadas para registrar dados de clientes, obras, profissionais e demais titulares envolvidos.",
          },
          {
            title: "Armazenamento local",
            body: "A versão Beta não exige conta e não possui sincronização automática com servidores NEXACT. Registros estruturados são mantidos em banco SQLite no dispositivo, e evidências e documentos ficam no armazenamento privado do aplicativo, com metadados e verificações de integridade quando aplicável.",
          },
          {
            title: "Câmera, fotografias e documentos",
            body: "A câmera é solicitada somente quando o usuário inicia uma captura. A seleção de documentos e o acesso a arquivos ocorrem em ações iniciadas pelo usuário para anexar, exportar ou compartilhar conteúdo técnico.",
          },
          {
            title: "Localização opcional",
            body: "A localização aproximada ou precisa é solicitada apenas quando o usuário pede o registro pontual de localização. Recusar a permissão não apaga dados e limita somente essa função.",
          },
          {
            title: "Compartilhamento voluntário",
            body: "O aplicativo não envia automaticamente ensaios, fotografias, documentos ou localização. Ao usar Compartilhar, o Android apresenta os destinos instalados e o usuário escolhe para onde o arquivo será enviado. O tratamento posterior passa a depender do aplicativo ou destinatário selecionado.",
          },
          {
            title: "Feedback e suporte",
            body: "A ação Enviar feedback abre o cliente de e-mail escolhido pelo usuário com a versão e o build do aplicativo. Nenhum dado de ensaio, fotografia, documento ou dado pessoal é anexado automaticamente. Mensagens enviadas voluntariamente serão tratadas para atendimento e resposta à solicitação.",
          },
          {
            title: "Pagamentos, anúncios e telemetria",
            body: "Compras e pagamentos reais não estão disponíveis nesta versão Beta. O aplicativo não coleta dados de cartão, não exibe anúncios e não configura analytics ou diagnóstico remoto obrigatório do produto. A infraestrutura Expo e React Native pode declarar acesso à internet, embora o fluxo técnico principal opere offline.",
          },
          {
            title: "Retenção, exclusão e cópias",
            body: "Os dados permanecem no dispositivo até que o usuário os remova, limpe o armazenamento ou desinstale o aplicativo, ressalvadas cópias já exportadas ou compartilhadas. Antes de remover o aplicativo, o usuário deve preservar os documentos exigidos por seu procedimento profissional.",
          },
          {
            title: "Direitos dos titulares",
            body: "Solicitações de acesso, correção, informação ou eliminação devem considerar que a NEXACT não recebe automaticamente a base local do aplicativo. Quando os dados estiverem sob controle do usuário ou de sua organização, essa pessoa ou organização será o ponto inicial para o exercício dos direitos aplicáveis.",
          },
          {
            title: "Contato",
            body: "Dúvidas e solicitações sobre esta política podem ser encaminhadas para feedback@nexact.com.br. Não inclua dados de ensaio, fotografias, documentos ou dados pessoais desnecessários na mensagem.",
          },
        ]}
      />
    </>
  );
}
