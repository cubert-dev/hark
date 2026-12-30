import { describe, expect, it } from 'vitest'
import { linkInArgs, linkRoute, linkedMeeting, meetingLink, registersLinks } from '../src/main/meetingLink'

const ID = '3f2b8c1e-5a47-4d09-9c1b-7e2a6f0d4b11'

describe('a link to a meeting', () => {
  it('is hark://meeting/<id>, and reads back to the same id', () => {
    expect(meetingLink(ID)).toBe(`hark://meeting/${ID}`)
    expect(linkedMeeting(meetingLink(ID))).toBe(ID)
    // an uploaded file's meeting has a token for an id, not a UUID
    expect(linkedMeeting('hark://meeting/aB3_x-9')).toBe('aB3_x-9')
  })

  it('names no meeting when it is anything but exactly that', () => {
    for (const link of [
      '', 'yogurt:', 'hark://', 'hark://meeting', 'hark://meeting/', `yogurt:meeting/${ID}`, `yogurt:/meeting/${ID}`, `hark:///meeting/${ID}`,
      // other schemes, hosts and actions
      `https://meeting/${ID}`, `file://meeting/${ID}`, `yogurt-audio://meeting/${ID}`, `YOGURT://meeting/${ID}`, `hark://Meeting/${ID}`,
      `hark://note/${ID}`, `hark://settings`, `hark://record/${ID}`, `hark://meeting.evil.example/${ID}`, `hark://user:pw@meeting/${ID}`, `hark://meeting:80/${ID}`,
      // more than an id
      `hark://meeting/${ID}/`, `hark://meeting/${ID}/delete`, `hark://meeting//${ID}`, `hark://meeting/${ID}?record=1`, `hark://meeting/${ID}#stop`,
      `hark://meeting/${ID} --hidden`, ` hark://meeting/${ID}`, `hark://meeting/${ID}\n`, `hark://meeting/${ID}\0`,
      // paths and encodings
      'hark://meeting/..', 'hark://meeting/../settings', 'hark://meeting/..%2Fsettings', 'hark://meeting/%2e%2e', `hark://meeting/${ID}%00`, 'hark://meeting/a%20b',
      'hark://meeting/a\\b', 'hark://meeting/a.b', 'hark://meeting/mötet', 'hark://meeting/<script>',
      // too long for an id
      `hark://meeting/${'a'.repeat(65)}`, `hark://meeting/${'a'.repeat(1_000_000)}`,
    ]) expect(linkedMeeting(link), JSON.stringify(link.slice(0, 80))).toBeNull()
  })

  it('goes to the meeting when there is one, and to the meeting list otherwise', () => {
    const there = (id: string) => id === ID
    expect(linkRoute(meetingLink(ID), there)).toBe(`/note/${ID}`)
    expect(linkRoute(meetingLink('gone'), there)).toBe('')
    expect(linkRoute('hark://settings', there)).toBe('')
    expect(linkRoute(`hark://meeting/${ID}/../../settings`, there)).toBe('')
    // a bad link is never looked up
    expect(linkRoute('hark://meeting/../x', () => { throw new Error('looked up') })).toBe('')
  })

  it('is found among the arguments Windows and Linux start Hark with', () => {
    expect(linkInArgs(['C:\\Hark\\Hark.exe', meetingLink(ID)])).toBe(meetingLink(ID))
    expect(linkInArgs(['/opt/hark', '--no-sandbox', 'hark://anything else'])).toBe('hark://anything else')
    expect(linkInArgs(['/opt/hark', 'HARK://meeting/x'])).toBe('HARK://meeting/x')
    expect(linkInArgs(['/opt/hark', '--hidden', '--started-by=ai-app'])).toBeUndefined()
    expect(linkInArgs(['/opt/hark', '--url=hark://meeting/x', '/home/me/yogurt:notes'])).toBeUndefined()
  })
})

describe('registering hark:// with the system', () => {
  const installed = { packaged: true, fake: false, profile: false, appImage: false }
  it('is done by the installed app on Windows and by the Linux AppImage; a Mac reads it from the app itself', () => {
    expect(registersLinks({ ...installed, platform: 'win32' })).toBe(true)
    expect(registersLinks({ ...installed, platform: 'linux', appImage: true })).toBe(true)
    expect(registersLinks({ ...installed, platform: 'linux' })).toBe(false)
    expect(registersLinks({ ...installed, platform: 'darwin' })).toBe(false)
  })
  it('never while developing, testing or on a separate profile, so links keep opening the installed Hark', () => {
    for (const platform of ['win32', 'linux']) {
      expect(registersLinks({ ...installed, appImage: true, platform, packaged: false })).toBe(false)
      expect(registersLinks({ ...installed, appImage: true, platform, fake: true })).toBe(false)
      expect(registersLinks({ ...installed, appImage: true, platform, profile: true })).toBe(false)
    }
  })
})
