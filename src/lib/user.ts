type UserLike = {
  email?: string | null
  user_metadata?: { full_name?: string; name?: string } | null
}

function metadataName(user: UserLike): string | null {
  const name = user.user_metadata?.full_name ?? user.user_metadata?.name
  return name && name.trim().length > 0 ? name.trim() : null
}

export function getStudentInitials(user: UserLike): string {
  const name = metadataName(user)
  if (name) {
    const parts = name.split(/\s+/)
    return parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : parts[0].slice(0, 2).toUpperCase()
  }
  const handle = (user.email ?? 'ST').split('@')[0]
  return handle.slice(0, 2).toUpperCase()
}

/** First name from profile metadata only — never derived from the raw email. */
export function getStudentFirstName(user: UserLike): string | null {
  const name = metadataName(user)
  return name ? name.split(/\s+/)[0] : null
}
