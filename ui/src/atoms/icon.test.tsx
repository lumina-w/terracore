import { render, screen } from '@testing-library/react'
import { Sprout } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GoogleIcon, WhatsAppIcon } from '#ui/atoms/brand-icons'
import { Icon } from '#ui/atoms/icon'
import { Spinner } from '#ui/atoms/spinner'
import { iconStroke } from '#ui/tokens/tokens'

describe('Icon', () => {
  it('is decorative by default', () => {
    const { container } = render(<Icon icon={Sprout} />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('is announced when it has a label', () => {
    render(<Icon icon={Sprout} label="Cultivo" />)
    expect(screen.getByRole('img', { name: 'Cultivo' })).toBeInTheDocument()
  })

  it('takes its size from the icon tokens and its stroke from the stroke token', () => {
    const { container } = render(<Icon icon={Sprout} size="lg" />)
    const svg = container.querySelector('svg')
    expect(svg?.getAttribute('class')).toContain('size-icon-lg')
    expect(svg?.getAttribute('style')).toContain(`stroke-width: ${iconStroke}`)
  })

  it('renders on the server', () => {
    expect(renderToStaticMarkup(<Icon icon={Sprout} />)).toContain('size-icon-md')
  })
})

describe('Spinner', () => {
  it('is silent inside a busy control and a status with a label', () => {
    const { container, rerender } = render(<Spinner />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    rerender(<Spinner label="Cargando animales" />)
    expect(screen.getByRole('status', { name: 'Cargando animales' })).toBeInTheDocument()
  })
})

describe('brand icons', () => {
  it('are decorative and sized by the icon tokens', () => {
    const html = renderToStaticMarkup(
      <>
        <GoogleIcon />
        <WhatsAppIcon />
      </>,
    )
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(2)
    expect(html).toContain('size-icon-md')
    expect(html).toContain('size-icon-lg')
  })
})
