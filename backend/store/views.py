from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth.models import User
from .serializers import RegisterSerializer, UserSerializer
from rest_framework import status
from .models import Product, Catagroy, Cart, CartItem, Order, OrderItem
from .serializers import ProductSerializer, CatagroySerializer, CartSerializer, CartItemSerializer

@api_view(['GET'])
def get_products(request):
    product = Product.objects.all()
    serializer =  ProductSerializer(product, many=True)
    return Response(serializer.data)


@api_view(['GET'])
def get_product(request, pk):
    try:
        product = Product.objects.get(id=pk)
        serializer = ProductSerializer(product, context = {'request': request})
        return Response(serializer.data)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)



@api_view(['GET'])
def get_catagorys(request):
    catagory = Catagroy.objects.all()
    serializer =  CatagroySerializer(catagory, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    user = request.user
    cart,created = Cart.objects.get_or_create(user=request.user)
    serializer = CartSerializer(cart)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    product_id = request.data.get('product_id')
    product = Product.objects.get(id=product_id)
    cart, created = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)

    if not created:
        item.quantity += 1
        item.save()

    return Response({'message': 'Product added to cart successfully.','cart': CartSerializer(cart).data})



@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_cart(request):
    item_id = request.data.get('item_id')
    quantity = request.data.get('quantity')

    if not item_id or not quantity:
        return Response({'error': 'item_id and quantity are required.'}, status=400)

    try:
        item = CartItem.objects.get(id=item_id)
        if int(quantity) <= 0:
           item.delete()
           return Response({'error': 'quantity must be greater than 0. Item removed from cart.'}, status=400)
        item.quantity = quantity
        item.save()
        return Response({'message': 'Cart item updated successfully.', 'cart': CartSerializer(item.cart).data})
    except CartItem.DoesNotExist:
        return Response({'error': 'Cart item not found.'}, status=404)

    

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request):
    item_id = request.data.get('item_id')
    CartItem.objects.filter(id=item_id).delete()
    return Response({'message': 'Item removed from cart successfully.'})    



@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    try:
        name = request.data.get('name')
        address = request.data.get('address')
        phone = request.data.get('phone')
        payment_method = request.data.get('payment_method', 'COD')

        if not phone or not phone.isdigit() or len(phone) < 10:
            return Response(
                {'message': 'Invalid phone number'},
                status=400
            )

        cart, created = Cart.objects.get_or_create(user=request.user)

        if not cart.items.exists():
            return Response({'error': 'Cart is empty'}, status=400)

        total = sum(
            item.product.price * item.quantity
            for item in cart.items.all()
        )

        order_obj = Order.objects.create(
            user=request.user,
            total_amount=total
        )

        for item in cart.items.all():
            OrderItem.objects.create(
                order=order_obj,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price
            )

        cart.items.all().delete()

        return Response({
            'message': 'Order created successfully',
            'order_id': order_obj.id
        })

    except Exception as e:
        return Response({'error': str(e)}, status=500)


@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response({"message":"User created successfully", "user":UserSerializer(user).data}, status=status.HTTP_201_CREATED)
    return Response(serializer.error, status=status.HTTP_400_BAD_REQUEST)