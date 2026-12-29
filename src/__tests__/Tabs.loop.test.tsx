import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tab, TabList, TabPanel, Tabs, type TabsProps } from '../index'

function renderTabs(props: Partial<TabsProps> = {}) {
  render(
    <Tabs selected={1} focusOnInit {...props}>
      <TabList>
        <Tab disabled>Disabled start</Tab>
        <Tab>First</Tab>
        <Tab disabled>Disabled middle</Tab>
        <Tab>Last</Tab>
        <Tab disabled>Disabled end</Tab>
      </TabList>
      <TabPanel index={1}>First panel</TabPanel>
      <TabPanel index={3}>Last panel</TabPanel>
    </Tabs>,
  )
  return {
    first: screen.getByRole('tab', { name: 'First' }),
    last: screen.getByRole('tab', { name: 'Last' }),
  }
}

const directions = [
  {
    name: 'horizontal LTR',
    dir: 'ltr',
    orientation: 'horizontal',
    previous: 'ArrowLeft',
    next: 'ArrowRight',
  },
  {
    name: 'horizontal RTL',
    dir: 'rtl',
    orientation: 'horizontal',
    previous: 'ArrowRight',
    next: 'ArrowLeft',
  },
  {
    name: 'vertical',
    dir: 'ltr',
    orientation: 'vertical',
    previous: 'ArrowUp',
    next: 'ArrowDown',
  },
] as const

describe('Arrow-key looping', () => {
  describe.each([true, false])('with autoActivate=%s', (autoActivate) => {
    it.each(directions)(
      'stops at both enabled edges in $name when loop is false',
      async ({ dir, orientation, previous, next }) => {
        const user = userEvent.setup()
        const onSelect = vi.fn()
        const { first, last } = renderTabs({
          autoActivate,
          dir,
          loop: false,
          onSelect,
          orientation,
        })

        expect(first).toHaveFocus()
        await user.keyboard(`{${previous}}`)
        expect(first).toHaveFocus()
        expect(onSelect).not.toHaveBeenCalled()

        await user.keyboard(`{${next}}`)
        expect(last).toHaveFocus()
        expect(last).toHaveAttribute('aria-selected', String(autoActivate))
        if (autoActivate) {
          expect(onSelect).toHaveBeenCalledExactlyOnceWith(3, 1)
        } else {
          expect(onSelect).not.toHaveBeenCalled()
        }

        onSelect.mockClear()
        await user.keyboard(`{${next}}`)
        expect(last).toHaveFocus()
        expect(onSelect).not.toHaveBeenCalled()

        await user.keyboard(`{${previous}}`)
        expect(first).toHaveFocus()
        expect(first).toHaveAttribute('aria-selected', 'true')
      },
    )
  })

  it.each([{}, { loop: true }])('keeps wrapping with %j', async (props) => {
    const user = userEvent.setup()
    const { first, last } = renderTabs({ ...props, autoActivate: false })
    await user.keyboard('{ArrowLeft}')
    expect(last).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(first).toHaveFocus()
  })

  it('leaves Home, End and manual activation unchanged', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const { first, last } = renderTabs({
      autoActivate: false,
      loop: false,
      onSelect,
    })

    await user.keyboard('{End}')
    expect(last).toHaveFocus()
    expect(first).toHaveAttribute('aria-selected', 'true')
    await user.keyboard('{Home}')
    expect(first).toHaveFocus()
    await user.keyboard('{End}{Enter}')
    expect(last).toHaveAttribute('aria-selected', 'true')
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(3, 1)
  })
})
