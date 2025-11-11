interval = 1
time = "m"
coin = "BTCUSDT"
$('#1m').css('color', '#F0B90B')

async function getPrice(coi) {
  try {
    const res = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${coi}`);
    const data = await res.json();

    const currentPrice = parseFloat(data.price);
    return currentPrice;
  } catch (err) {
    console.error('Ошибка при загрузке данных:', err);
  }
}


async function getAllSymbols(limit = 20) {
  try {
    const res = await fetch('https://api.binance.com/api/v3/exchangeInfo');
    const data = await res.json();

    const symbols = data.symbols.map(s => s.symbol).slice(0, limit);

    return symbols;
  } catch (err) {
    console.error('Ошибка при получении списка монет:', err);
  }
}

async function showTop40Coins() {
  all_pairs = await getAllSymbols();
  for (i=0; i < 20; i++){
    coin_name = all_pairs[i]
    coin_price = await getPrice(coin_name)
    document.getElementById('sec').innerHTML += `<div class="coins" id="${coin_name}"><div class="box">${ coin_name }</div><div class="price">${ coin_price }</div></div>`
  }
}

showTop40Coins()

$(document).on('click', '.coins', function() {
  $('html, body').animate({ scrollTop: 0 }, 500);
  const id = $(this).attr('id');
  coin = id;
  drawChart();
});

last_price = null
async function updatePrice() {
  $('#name_coin').html(coin + ':'); 
  price_now = await getPrice(coin)
  if (last_price == null){
    last_price = price_now
  }else{
    if(last_price - price_now < 0){
      $('#coin_price').html('+' + price_now); 
      $('#coin_price').css('color', 'green'); 
      last_price = price_now
    }else if(last_price - price_now > 0){
      $('#coin_price').html('-' + price_now); 
      $('#coin_price').css('color', 'red');
      last_price = price_now
    }else if(last_price - price_now == 0){
      $('#coin_price').html('' + price_now); 
      $('#coin_price').css('color', 'white');
      last_price = price_now
    }
  }
}


$('.button').click(function(){
  id = $(this).attr('id');
  number = id.replace(/[^\d]/g, ''); 
  letter = id.replace(/\d/g, ''); 
  
  $('#' + interval + time).css('color', 'gray')
  $('#' + id).css('color', '#F0B90B')

  interval = number
  time = letter
  drawChart();
})

async function getBTC30MinCandles() {
  try {
    const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${coin}&interval=${interval + time}&limit=54`);
    const data = await res.json();

    const candles = data.map(d => ({
      open: parseFloat(d[1]),
      high: parseFloat(d[2]),
      low: parseFloat(d[3]),
      close: parseFloat(d[4]),
    }));
    return candles;

  } catch (err) {
    console.error('Ошибка при загрузке данных:', err);
  }
}


async function drawChart() {
  updatePrice()
  const candles = await getBTC30MinCandles();

  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const candleWidth = 10;
  const spacing = 5;
  const chartHeight = canvas.height;

  const maxPrice = Math.max(...candles.map(c => c.high));
  const minPrice = Math.min(...candles.map(c => c.low));

  const priceBuffer = (maxPrice - minPrice) * 0.05;  
  const adjustedMaxPrice = maxPrice + priceBuffer;
  const adjustedMinPrice = minPrice - priceBuffer;

  function priceToY(price) {
    const scale = chartHeight / (adjustedMaxPrice - adjustedMinPrice);
    return chartHeight - (price - adjustedMinPrice) * scale;
  }

  candles.forEach((candle, index) => {
    const x = index * (candleWidth + spacing) + 25;
    const yOpen = priceToY(candle.open);
    const yClose = priceToY(candle.close);
    const yHigh = priceToY(candle.high);
    const yLow = priceToY(candle.low);

    const isBull = candle.close > candle.open;
    ctx.strokeStyle = isBull ? 'green' : 'red';
    ctx.fillStyle = isBull ? 'green' : 'red';

    ctx.beginPath();
    ctx.moveTo(x + candleWidth / 2, yHigh);
    ctx.lineTo(x + candleWidth / 2, yLow);
    ctx.stroke();

    const bodyY = Math.min(yOpen, yClose);
    const bodyHeight = Math.abs(yClose - yOpen);
    ctx.fillRect(x, bodyY, candleWidth, bodyHeight || 1);
  });
}

drawChart();
setInterval(async () => {
  await drawChart();
}, 3000); 
