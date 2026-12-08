/* External visual references for tray details. Example days belong to the linked grows. */
(() => {
'use strict';
const home = path => 'https://homemicrogreens.com/' + path;
const onTheGrow = slug => 'https://onthegrow.net/blogs/microgreens/' + slug;
const video = (id, seconds) => 'https://www.youtube.com/watch?v=' + id + (seconds ? '&t=' + seconds + 's' : '');
const atText = (url, quote) => url + '#:~:text=' + encodeURIComponent(quote);
const amaranth = home('how-to-grow-amaranth-microgreens/');
const broccoli = home('broccoli-microgreens/');

const stageLinks = {
  amaranth: [
    ['First sprouts · day 2', atText(home('amaranth-microgreens/'), 'On Day 2, take a look at the amaranth seeds.')],
    ['Ready for lights · around day 3', atText(amaranth, 'The amaranth seedlings in the photo below are ready to be placed under the lights.')],
    ['Harvest photo · day 16', atText(amaranth, 'The amaranth plants in the photo below grew for 16 days.')]
  ],
  broccoli: [
    ['Early germination · day 2', atText(broccoli, 'The broccoli seedlings in the photo below')],
    ['Ready for lights · day 3', atText(broccoli, 'On the third day, we removed the cover and placed the tray under an')],
    ['Harvest photo · day 8', atText(broccoli, 'The broccoli plants in the photo below grew for eight days.')]
  ],
  'radish-daikon': [
    ['First sprouts · time-lapse', video('XJdVPDlhbJQ', 53)],
    ['Ready to remove the weight · day 4', video('JzIBcVZPQMg', 839)],
    ['Ready for lights · day 6', video('JzIBcVZPQMg', 984)],
    ['Harvest video · day 10', video('JzIBcVZPQMg', 1608)]
  ]
};

const cropGuides = [
  [['radish-red-arrow'], 'Radish photo guide', home('radish-microgreens/')],
  [['radish-hong-vit'], 'Hong Vit radish grow video', video('64xkV3Vcgh8')],
  [['radish-rambo'], 'Rambo radish photo guide', home('rambo-radish-microgreens/')],
  [['red-cabbage','green-cabbage'], 'Red Acre cabbage grow video', video('D3vnBEvYDZo')],
  [['kale-red-russian','kale-curly'], 'Red Russian kale grow video', video('iSgdWeqnVGk')],
  [['kohlrabi'], 'Kohlrabi grow video', video('yq8pI7jf7d4')],
  [['cauliflower'], 'Cauliflower harvest video', video('1JsN8pZ60n4')],
  [['pak-choi','mizuna'], 'Pak choi and mizuna grow video', 'https://urbangreensproject.org/growing-microgreens-in-your-kitchen/'],
  [['tatsoi'], 'Tatsoi photo guide', home('how-to-grow-tatsoi-mustard-microgreens/')],
  [['tokyo-bekana'], 'Tokyo Bekana photo guide', home('tokyo-bekana/')],
  [['mustard-garnet','mustard-ruby'], 'Red mustard photo guide', home('mustard-microgreens/')],
  [['arugula'], 'Arugula grow video', video('VrczfgvyKvc')],
  [['basil-genovese','basil-italian','basil-dark-opal','basil-red-rubin','basil-lemon'],
    'Genovese basil photo guide', home('genovese-basil/')],
  [['shiso-britton','shiso-green','shiso-purple'], 'Green shiso grow video', video('UbVJtPXIK1s')],
  [['cilantro-whole','cilantro-split'], 'Cilantro grow guide', onTheGrow('how-to-grow-cilantro-microgreens')],
  [['dill'], 'Dill photo guide', home('how-to-grow-dill-microgreens/')],
  [['fennel'], 'Fennel growing diary', 'https://www.hamama.com/blogs/hamama-blog/aromatic-fennel-growing-diary'],
  [['chervil'], 'Chervil photo guide', home('how-to-grow-chervil-microgreens/')],
  [['parsley'], 'Parsley grow video', video('ywNU8yDY9R4')],
  [['celery'], 'Celery photo guide', home('micro-celery/')],
  [['beet'], 'Bull’s Blood beet photo guide', home('growing-beet-microgreens/')],
  [['chard'], 'Swiss chard grow guide', onTheGrow('how-to-grow-swiss-chard-microgreens')],
  [['pea-basic','pea-tendril'], 'Pea shoot grow guide', onTheGrow('how-to-grow-pea-microgreens')],
  [['sunflower'], 'Sunflower grow guide', onTheGrow('how-to-grow-sunflower-microgreens')],
  [['lettuce'], 'Lettuce photo guide', home('lettuce-microgreens/')],
  [['onion','chives'], 'Onion microgreens photo guide', home('onion-microgreens/')],
  [['scallion'], 'Scallion grow video', video('S_rmi1kvmd4')],
  [['nasturtium'], 'Nasturtium photo guide', home('nasturtium-microgreens/')],
  [['cantaloupe'], 'Cantaloupe germination video', video('bFBQ2nkmtPQ')],
  [['marigold'], 'Edible marigold grow video', video('p8J48kRrgCU')],
  [['chia'], 'Chia grow guide', 'https://lanitexhydrogarden.com.au/blogs/microgreen-blog/how-to-grow-chia-microgreens-australia'],
  [['fenugreek'], 'Fenugreek grow guide', home('fenugreek-microgreens/')],
  [['wheat'], 'Wheatgrass photo guide', home('how-to-grow-wheat-grass-at-home/')]
];

const general = ['General microgreen photo guide (Penn State Extension)',
  'https://extension.psu.edu/a-step-by-step-guide-for-growing-microgreens-at-home'];
const byCrop = new Map(cropGuides.flatMap(([ids, label, url]) => ids.map(id => [id, [label, url]])));
window.GrowStageGuides = {
  forCrop(cropId) {
    const stages = Object.hasOwn(stageLinks, cropId) ? stageLinks[cropId] : null;
    return {links: stages || [byCrop.get(cropId) || general], hasExampleDays: !!stages};
  }
};
})();
