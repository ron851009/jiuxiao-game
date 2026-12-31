"""Navigate through the normal three-realm menu, including nested workshops."""
def sky_go(p,click,k):
 target='[data-sky="'+k+'"]:visible'
 if not p.locator(target).count() and p.locator('#jxSky[data-page=vista]').count():
  if k=='home':return
  click('[data-sky="arts"]' if k.startswith('facility:') else '[data-sky="menu"]')
 click(target)
