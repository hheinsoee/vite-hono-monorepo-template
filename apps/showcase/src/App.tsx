import { useState } from 'react'
import { Avatar, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Heading, Input, Separator, Skeleton } from '@template/ui'
import { ItemCard } from './components/ItemCard.js'
import { MOCK_ITEMS } from './mocks/items.js'

const SWATCHES = [
  { token: '--background', label: 'background' },
  { token: '--foreground', label: 'foreground' },
  { token: '--primary', label: 'primary' },
  { token: '--secondary', label: 'secondary' },
  { token: '--muted', label: 'muted' },
  { token: '--accent', label: 'accent' },
  { token: '--destructive', label: 'destructive' },
  { token: '--border', label: 'border' },
]

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

export default function App() {
  const [dark, setDark] = useState(false)

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen bg-background text-foreground">
        <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">@template/ui</p>
              <h1 className="text-xl font-semibold tracking-tight">UI Showcase</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setDark((d) => !d)}>
                {dark ? 'Light' : 'Dark'}
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto flex max-w-6xl flex-col gap-14 px-6 py-10">
          <Section title="Foundations" description="Theme tokens from packages/ui/src/styles/globals.css">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SWATCHES.map((s) => (
                <div key={s.token} className="flex flex-col gap-2">
                  <div
                    className="h-16 rounded-lg border border-border"
                    style={{ background: `var(${s.token})` }}
                  />
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section
            title="Typography"
            description="Heading scale — tight tracking, text-balance wrapping"
          >
            <div className="flex flex-col gap-4">
              <Heading size="hero" as="h1">
                Build on top of this.
              </Heading>
              <Heading size="title">Structured content, real components.</Heading>
              <Heading size="section">Featured this week</Heading>
              <Heading size="subtitle" as="p">
                Swap this copy and the mock data for your own domain.
              </Heading>
            </div>
          </Section>

          <Section title="Buttons">
            <div className="flex flex-wrap items-center gap-3">
              <Button>Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
              <Button variant="destructive">Destructive</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="default">Default</Button>
              <Button size="lg">Large</Button>
            </div>
          </Section>

          <Section title="Badges">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="destructive">Destructive</Badge>
            </div>
          </Section>

          <Section title="Inputs">
            <div className="flex max-w-sm flex-col gap-3">
              <Input placeholder="Search…" />
              <Input placeholder="Disabled" disabled />
            </div>
          </Section>

          <Section title="Cards">
            <Card className="max-w-sm">
              <CardHeader>
                <CardTitle>Example card</CardTitle>
                <CardDescription>Composed from Card primitives</CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Example composed card — see ItemCard below for a fuller composition.
              </CardContent>
            </Card>
          </Section>

          <Section title="Avatar, Separator & Skeleton">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Avatar fallback="AB" />
                <Separator orientation="vertical" className="h-6" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </Section>

          <Section
            title="Item catalog preview"
            description="Mock items composed from Button/Badge/Card/Input — apps/showcase/src/mocks/items.ts, not real data"
          >
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {MOCK_ITEMS.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          </Section>
        </main>
      </div>
    </div>
  )
}
