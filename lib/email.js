import nodemailer from 'nodemailer'

// === MODIFICATION : utilitaire d'envoi d'emails (validation/refus de compte alumni) ===
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: process.env.SMTP_USER && process.env.SMTP_PASS
    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    : undefined,
})

export async function sendEmail({ to, subject, html, text }) {
  // En développement sans SMTP configuré, on loggue plutôt que d'envoyer vraiment
  if (!process.env.SMTP_HOST || process.env.SMTP_HOST === 'smtp.ethereal.email') {
    console.log('[EMAIL SIMULÉ]', { to, subject, text })
    return { success: true, simulated: true }
  }
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || '"YEP Niger" <noreply@yepniger.org>',
      to,
      subject,
      html,
      text,
    })
    return { success: true, messageId: info.messageId }
  } catch (e) {
    console.error('[EMAIL ERREUR]', e.message)
    return { success: false, error: e.message }
  }
}

// Construit le contenu HTML de l'email de validation de compte
export function buildApprovalEmail({ name, loginUrl }) {
  return {
    subject: 'Votre compte YEP Niger a été approuvé',
    text: `Bonjour ${name},\n\nVotre compte alumni YEP Niger a été approuvé par l'administrateur. Vous pouvez désormais vous connecter à votre espace alumni via le lien ci-dessous :\n\n${loginUrl}\n\nCordialement,\nL'équipe YEP Niger`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background:#F8F9FC;">
        <h2 style="color:#2B145F;">Votre compte YEP Niger a été approuvé <span style="color:#22c55e;">✔</span></h2>
        <p>Bonjour <b>${name}</b>,</p>
        <p>Votre compte alumni YEP Niger a été approuvé par l'administrateur. Vous pouvez désormais vous connecter à votre espace alumni via le bouton ci-dessous :</p>
        <a href="${loginUrl}" style="display:inline-block; margin: 20px 0; padding: 12px 24px; background:#5C3AA8; color:#fff; text-decoration:none; border-radius:8px; font-weight:600;">Se connecter à mon espace alumni</a>
        <p style="color:#666; font-size:14px;">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur : ${loginUrl}</p>
        <hr style="border:none; border-top:1px solid #ddd; margin: 20px 0;" />
        <p style="color:#888; font-size:12px;">Cordialement,<br/>L'équipe YEP Niger</p>
      </div>
    `,
  }
}

// Construit le contenu HTML de l'email de refus de compte
export function buildRejectionEmail({ name, loginUrl, note }) {
  return {
    subject: 'Votre compte YEP Niger n’a pas pu être approuvé',
    text: `Bonjour ${name},\n\nVotre demande de compte alumni YEP Niger a été refusée par l'administrateur.${note ? '\nMotif : ' + note : ''}\n\nVous pouvez soumettre une nouvelle demande via le lien ci-dessous :\n\n${loginUrl}\n\nCordialement,\nL'équipe YEP Niger`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background:#F8F9FC;">
        <h2 style="color:#dc2626;">Votre demande de compte a été refusée <span style="color:#ef4444;">✘</span></h2>
        <p>Bonjour <b>${name}</b>,</p>
        <p>Malheureusement, votre demande de compte alumni YEP Niger n’a pas pu être approuvée par l'administrateur.${note ? '<br/><br/><b>Motif :</b> ' + note : ''}</p>
        <p>Vous pouvez soumettre une nouvelle demande ou contacter l'administrateur pour plus d'informations :</p>
        <a href="${loginUrl}" style="display:inline-block; margin: 20px 0; padding: 12px 24px; background:#5C3AA8; color:#fff; text-decoration:none; border-radius:8px; font-weight:600;">Soumettre une nouvelle demande</a>
        <p style="color:#666; font-size:14px;">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur : ${loginUrl}</p>
        <hr style="border:none; border-top:1px solid #ddd; margin: 20px 0;" />
        <p style="color:#888; font-size:12px;">Cordialement,<br/>L'équipe YEP Niger</p>
      </div>
    `,
  }
}

// === MODIFICATION : emails spécifiques à la validation/refus de projet ===

// Construit le contenu HTML de l'email d'approbation de projet
export function buildProjectApprovalEmail({ name, projectName, loginUrl }) {
  return {
    subject: 'Votre projet YEP Niger a été approuvé et publié',
    text: `Bonjour ${name},\n\nVotre projet "${projectName}" a été approuvé par l'administrateur et est désormais publié sur le site public YEP Niger. Vous pouvez vous connecter à votre espace alumni pour gérer votre profil et vos projets via le lien ci-dessous :\n\n${loginUrl}\n\nCordialement,\nL'équipe YEP Niger`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background:#F8F9FC;">
        <h2 style="color:#2B145F;">Votre projet a été approuvé et publié <span style="color:#22c55e;">✔</span></h2>
        <p>Bonjour <b>${name}</b>,</p>
        <p>Votre projet <b>"${projectName}"</b> a été approuvé par l'administrateur et est désormais publié sur le site public YEP Niger.</p>
        <p>Vous pouvez vous connecter à votre espace alumni pour gérer votre profil et vos projets via le bouton ci-dessous :</p>
        <a href="${loginUrl}" style="display:inline-block; margin: 20px 0; padding: 12px 24px; background:#5C3AA8; color:#fff; text-decoration:none; border-radius:8px; font-weight:600;">Accéder à mon espace alumni</a>
        <p style="color:#666; font-size:14px;">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur : ${loginUrl}</p>
        <hr style="border:none; border-top:1px solid #ddd; margin: 20px 0;" />
        <p style="color:#888; font-size:12px;">Cordialement,<br/>L'équipe YEP Niger</p>
      </div>
    `,
  }
}

// Construit le contenu HTML de l'email de refus de projet
export function buildProjectRejectionEmail({ name, projectName, loginUrl, note }) {
  return {
    subject: 'Votre projet YEP Niger n’a pas été approuvé',
    text: `Bonjour ${name},\n\nVotre projet "${projectName}" n'a pas été approuvé par l'administrateur.${note ? '\nMotif : ' + note : ''}\n\nVous pouvez modifier votre profil et soumettre à nouveau votre projet pour validation via le lien ci-dessous :\n\n${loginUrl}\n\nCordialement,\nL'équipe YEP Niger`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background:#F8F9FC;">
        <h2 style="color:#dc2626;">Votre projet n'a pas été approuvé <span style="color:#ef4444;">✘</span></h2>
        <p>Bonjour <b>${name}</b>,</p>
        <p>Votre projet <b>"${projectName}"</b> n'a pas été approuvé par l'administrateur.${note ? '<br/><br/><b>Motif :</b> ' + note : ''}</p>
        <p>Vous pouvez modifier votre profil et soumettre à nouveau votre projet pour validation :</p>
        <a href="${loginUrl}" style="display:inline-block; margin: 20px 0; padding: 12px 24px; background:#5C3AA8; color:#fff; text-decoration:none; border-radius:8px; font-weight:600;">Accéder à mon espace alumni</a>
        <p style="color:#666; font-size:14px;">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur : ${loginUrl}</p>
        <hr style="border:none; border-top:1px solid #ddd; margin: 20px 0;" />
        <p style="color:#888; font-size:12px;">Cordialement,<br/>L'équipe YEP Niger</p>
      </div>
    `,
  }
}
