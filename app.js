document.addEventListener('DOMContentLoaded', () => {
    // DOM Elementlerini Bağlama
    const stationType = document.getElementById('stationType');
    const batteryCapacity = document.getElementById('batteryCapacity');
    const chargingPower = document.getElementById('chargingPower');
    const currentCharge = document.getElementById('currentCharge');
    const targetCharge = document.getElementById('targetCharge');
    
    const currentChargeVal = document.getElementById('currentChargeVal');
    const targetChargeVal = document.getElementById('targetChargeVal');

    // Dinamik Tetikleyiciler
    stationType.addEventListener('change', handleStationChange);
    batteryCapacity.addEventListener('input', calculateUpdate);
    chargingPower.addEventListener('input', calculateUpdate);
    currentCharge.addEventListener('input', () => syncRanges('currentCharge'));
    targetCharge.addEventListener('input', () => syncRanges('targetCharge'));

    function handleStationChange() {
        const type = stationType.value;
        if (type === 'AC-HOME-11') chargingPower.value = 11;
        else if (type === 'AC-WORK-22') chargingPower.value = 22;
        else if (type === 'DC-FAST-60') chargingPower.value = 60;
        else if (type === 'DC-FAST-120') chargingPower.value = 120;
        else if (type === 'DC-ULTRA-175') chargingPower.value = 175;
        calculateUpdate();
    }

    function syncRanges(id) {
        let cur = parseInt(currentCharge.value);
        let tgt = parseInt(targetCharge.value);

        if (id === 'currentCharge' && cur >= tgt) {
            targetCharge.value = cur + 1;
        } else if (id === 'targetCharge' && tgt <= cur) {
            currentCharge.value = tgt - 1;
        }

        currentChargeVal.innerText = '%' + currentCharge.value;
        targetChargeVal.innerText = '%' + targetCharge.value;
        calculateUpdate();
    }

    function calculateUpdate() {
        const cap = parseFloat(batteryCapacity.value) || 0;
        const pwr = parseFloat(chargingPower.value) || 0;
        const cur = parseInt(currentCharge.value);
        const tgt = parseInt(targetCharge.value);

        if (cap <= 0 || pwr <= 0) return;

        const isDC = stationType.value.startsWith('DC');
        const tariffPrice = isDC ? 14.0 : 4.5;
        const efficiency = isDC ? 0.95 : 0.90;

        const netEnergy = cap * ((tgt - cur) / 100);
        const grossEnergy = netEnergy / efficiency;
        const totalCost = grossEnergy * tariffPrice;

        let durationHours = 0;
        if (isDC && tgt > 80) {
            if (cur < 80) {
                const p1Time = (cap * ((80 - cur) / 100)) / (pwr * efficiency);
                const p2Time = (cap * ((tgt - 80) / 100)) / ((pwr * 0.35) * efficiency);
                durationHours = p1Time + p2Time;
            } else {
                durationHours = netEnergy / ((pwr * 0.35) * efficiency);
            }
        } else {
            durationHours = netEnergy / (pwr * efficiency);
        }

        const h = Math.floor(durationHours);
        const m = Math.round((durationHours - h) * 60);

        // UI Güncelleme
        document.getElementById('resType').innerHTML = isDC ? 'DC Hızlı Şarj <span class="badge badge-dc">Hızlı</span>' : 'AC Standart Şarj <span class="badge badge-ac">Ekonomik</span>';
        document.getElementById('resTariff').innerText = tariffPrice.toFixed(2) + ' TL / kWh';
        document.getElementById('resNetEnergy').innerText = netEnergy.toFixed(2) + ' kWh';
        document.getElementById('resGrossEnergy').innerText = grossEnergy.toFixed(2) + ' kWh';
        document.getElementById('resDuration').innerText = `${h} saat ${m} dakika`;
        document.getElementById('resCost').innerText = totalCost.toFixed(2) + ' TL';

        const infoBox = document.getElementById('infoBox');
        if (isDC) {
            infoBox.innerHTML = '<strong>DC Hızlı Şarj Bilgisi:</strong> İstasyon verimliliği %95 kabul edilir. %80\'den sonra şarj hızı batarya sağlığı için otomatik olarak düşürülür.';
        } else {
            infoBox.innerHTML = '<strong>AC Şarj Bilgisi:</strong> Ev/İş yeri dönüşüm kayıpları nedeniyle verimlilik %90 kabul edilir. Güç doğrusal aktarılır.';
        }
    }

    // İlk Çalıştırma
    calculateUpdate();
});