exports.calculate = async ({ operation, a, b }) => {
    console.log("Calculator tool called");

    switch (operation) {

        case "add":
            return a + b;

        case "subtract":
            return a - b;

        case "multiply":
            return a * b;

        case "divide":
            if (b === 0) {
                throw new Error("Cannot divide by 0");
            }
            return a / b;

        case "mod":
            if (b === 0) {
                throw new Error("Cannot calculate mod by 0");
            }
            return a % b;

        case "power":
            return a ** b;

        default:
            throw new Error(`Unsupported operation: ${operation}`);
    }
};