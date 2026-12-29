// tools/currency.js

exports.convertCurrency = async ({ from, to, amount }) => {
    console.log("Currency tool called");

    const url = new URL("https://api.frankfurter.app/latest");

    url.searchParams.set("from", from);
    url.searchParams.set("to", to);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(await response.text());
    }

    const data = await response.json();

    const rate = data.rates[to];
    const convertedAmount = amount * rate;

    return {
        from,
        to,
        amount,
        rate,
        convertedAmount
    };
}

