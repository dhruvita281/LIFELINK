import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import userEvent from '@testing-library/user-event'
import NotFound from './NotFound'

describe('NotFound Component', () => {
  it('renders the 404 page heading', () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('heading', { name: /404 — page not found/i })
    ).toBeTruthy()
  })

  it('displays the page not found message', () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    )

    expect(
      screen.getByText(/the url may be incorrect/i)
    ).toBeTruthy()
  })

  it('displays a Back to home link', () => {
    render(
      <MemoryRouter>
        <NotFound />
      </MemoryRouter>
    )

    const homeLink = screen.getByRole('link', { name: /back to home/i })

    expect(homeLink).toBeTruthy()
    expect(homeLink.getAttribute('href')).toBe('/')
  })

  it('navigates to the home page when Back to home is clicked', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/invalid-page']}>
        <Routes>
          <Route path="/" element={<h1>Home Page</h1>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </MemoryRouter>
    )

    await user.click(screen.getByRole('link', { name: /back to home/i }))

    expect(
      screen.getByRole('heading', { name: 'Home Page' })
    ).toBeTruthy()
  })
})