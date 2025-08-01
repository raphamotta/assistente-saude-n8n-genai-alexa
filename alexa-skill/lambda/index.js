const Alexa = require('ask-sdk-core');
const https = require('https');

function sendMessageToEndpoint(message) {
    return new Promise((resolve, reject) => {
        const encodedMessage = encodeURIComponent(message);
        const endpointUrl = `https://seu_endpoint_n8n.com.br/webhook/alexa?texto=${encodedMessage}`;
        https.get(endpointUrl, (res) => {
            if (res.statusCode < 200 || res.statusCode >= 300) return reject(new Error(`Erro no N8N. Status: ${res.statusCode}`));
            let responseBody = '';
            res.on('data', (chunk) => { responseBody += chunk; });
            res.on('end', () => { resolve(responseBody); });
        }).on('error', (err) => reject(new Error(`Erro de conexão: ${err.message}`)));
    });
}

const LaunchRequestHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
    },
    handle(handlerInput) {
        const speakOutput = 'Bem-vindo ao seu Assistente de Saúde. Você pode dizer "consultar um exame" para começar.';
        return handlerInput.responseBuilder.speak(speakOutput).reprompt(speakOutput).getResponse();
    }
};

const ConsultarExameIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(handlerInput.requestEnvelope) === 'ConsultarExameIntent';
    },
    async handle(handlerInput) {
        const currentIntent = handlerInput.requestEnvelope.request.intent;
        
        if (handlerInput.requestEnvelope.request.dialogState !== 'COMPLETED') {
            return handlerInput.responseBuilder
                .addDelegateDirective(currentIntent)
                .getResponse();
        }

        const nomeExame = Alexa.getSlotValue(handlerInput.requestEnvelope, 'exame');
        let speakOutput;

        try {
            const n8nResponseBody = await sendMessageToEndpoint(nomeExame);
            const n8nResponseJson = JSON.parse(n8nResponseBody);

            if (n8nResponseJson && n8nResponseJson.alexaResponse) {
                speakOutput = `${n8nResponseJson.alexaResponse}. Posso ajudar com algo mais?`;
            } else {
                speakOutput = "Recebi uma resposta do sistema, mas não no formato que eu esperava. Gostaria de tentar outro exame?";
            }
        } catch (error) {
            console.error(error);
            speakOutput = `Desculpe, não consegui consultar seu exame. Ocorreu um erro. Quer tentar de novo?`;
        }

        return handlerInput.responseBuilder
            .speak(speakOutput)
            .reprompt("Posso ajudar com mais alguma coisa?")
            .getResponse();
    }
};

// HANDLER CORRIGIDO
const YesIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.YesIntent';
    },
    handle(handlerInput) {
        const speakOutput = 'Certo. Algum outro dado que você gostaria de consultar?';

        return handlerInput.responseBuilder
            .speak(speakOutput)
            .addElicitSlotDirective('exame', 'ConsultarExameIntent')
            .getResponse();
    }
};

const NoIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.NoIntent';
    },
    handle(handlerInput) {
        const speakOutput = 'Ok, até a próxima. Cuide-se!';
        return handlerInput.responseBuilder
            .speak(speakOutput)
            .getResponse();
    }
};

const HelpIntentHandler = { /* ... */ };
const CancelAndStopIntentHandler = { /* ... */ };
const SessionEndedRequestHandler = { /* ... */ };
const ErrorHandler = { /* ... */ };

exports.handler = Alexa.SkillBuilders.custom()
    .addRequestHandlers(
        LaunchRequestHandler,
        ConsultarExameIntentHandler,
        NoIntentHandler,
        YesIntentHandler,
        HelpIntentHandler,
        CancelAndStopIntentHandler,
        SessionEndedRequestHandler
    )
    .addErrorHandlers(ErrorHandler)
    .withApiClient(new Alexa.DefaultApiClient())
    .lambda();