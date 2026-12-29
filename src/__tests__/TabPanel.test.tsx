import { fireEvent, render } from '@testing-library/react'
import { byRole } from 'testing-library-selector'
import TabPanel from '../TabPanel'

const ui = {
  tabpanel: byRole('tabpanel'),
}

describe('TabPanel', () => {
  it('should render the component with the right role', () => {
    render(<TabPanel active>Test</TabPanel>)
    expect(ui.tabpanel.get()).toBeInTheDocument()
  })

  it('should be focusable by default', () => {
    render(<TabPanel active>Test</TabPanel>)
    expect(ui.tabpanel.get()).toHaveAttribute('tabindex', '0')
  })

  it('should allow overriding tabIndex', () => {
    render(
      <TabPanel active tabIndex={-1}>
        Test
      </TabPanel>,
    )
    expect(ui.tabpanel.get()).toHaveAttribute('tabindex', '-1')
  })

  it('mounts eager children before the first visit but keeps the panel hidden', () => {
    const { getByText } = render(<TabPanel mount="eager">Preview</TabPanel>)
    expect(getByText('Preview')).not.toBeVisible()
    expect(getByText('Preview')).not.toHaveAttribute('mount')
  })

  it.each([undefined, 'lazy'] as const)(
    'preserves input after the first visit with mount=%s',
    (mount) => {
      const panel = (active: boolean) => (
        <TabPanel active={active} mount={mount}>
          <input aria-label="Draft" />
        </TabPanel>
      )
      const { getByLabelText, queryByLabelText, rerender } = render(panel(false))
      expect(queryByLabelText('Draft')).not.toBeInTheDocument()
      rerender(panel(true))
      fireEvent.change(getByLabelText('Draft'), { target: { value: 'Hello' } })
      rerender(panel(false))
      expect(getByLabelText('Draft')).not.toBeVisible()
      rerender(panel(true))
      expect(getByLabelText('Draft')).toHaveValue('Hello')
    },
  )

  it('unmounts active-only children on hide and starts fresh on return', () => {
    const panel = (active: boolean) => (
      <TabPanel active={active} mount="active">
        <input aria-label="Draft" />
      </TabPanel>
    )
    const { getByLabelText, queryByLabelText, rerender } = render(panel(true))
    const container = ui.tabpanel.get()
    fireEvent.change(getByLabelText('Draft'), { target: { value: 'Hello' } })
    rerender(panel(false))
    expect(container).toBeInTheDocument()
    expect(queryByLabelText('Draft')).not.toBeInTheDocument()
    rerender(panel(true))
    expect(getByLabelText('Draft')).toHaveValue('')
  })
})
